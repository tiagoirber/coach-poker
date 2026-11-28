// =============================================================
// flashcards.js — Revisão espaçada sincronizada no Firestore
// Os cards nascem quando o aluno responde um quiz (errou → vence já).
// A agenda é calculada no servidor (routes/flashcards.js):
// Errei → 1min | Difícil → 10min | Bom → 1d+ | Fácil → 3d+
// =============================================================

import { fbAuth } from './config.js';
import { userApi, flashcardApi } from './api.js';

// ── State ─────────────────────────────────────────────────────
let sessionQueue = [];    // Cards desta sessão
let currentIndex = 0;
let isFlipped    = false;
let cramMode     = false; // "Revisar novamente": sessão extra que não mexe na agenda
let stats        = { total: 0, new: 0, learning: 0, mastered: 0 };

const LEGACY_DECK_KEY = 'flashcard_deck';

// Os textos vêm da lição já sanitizados (& < > como entidades). textContent
// mostraria "&amp;" — decodifica sem interpretar HTML.
function decodeEntities(s) {
  const t = document.createElement('textarea');
  t.innerHTML = s || '';
  return t.value;
}

// ── Init ──────────────────────────────────────────────────────
fbAuth.onAuthStateChanged(async (user) => {
  if (!user) return;
  try {
    const { user: data } = await userApi.getMe();
    const el = document.getElementById('nav-xp');
    el.textContent = `⚡ ${data.totalXP || 0} XP`;
    el.classList.remove('hidden');
  } catch {}
  await migrateLegacyDeck();
  await loadSession(false);
});

// Baralho antigo (só neste navegador) → Firestore, uma vez.
async function migrateLegacyDeck() {
  let legacy;
  try { legacy = JSON.parse(localStorage.getItem(LEGACY_DECK_KEY) || 'null'); } catch { legacy = null; }
  if (!Array.isArray(legacy) || !legacy.length) return;
  try {
    await flashcardApi.import(legacy);
    localStorage.removeItem(LEGACY_DECK_KEY);
  } catch (err) {
    // Fica para a próxima visita
    console.warn('Migração dos flashcards falhou:', err.message);
  }
}

async function loadSession(all) {
  cramMode = all;
  try {
    const data = await flashcardApi.list(all);
    sessionQueue = data.cards || [];
    stats = data.stats || stats;
  } catch (err) {
    console.error('Erro ao carregar flashcards:', err.message);
    sessionQueue = [];
  }
  currentIndex = 0;
  renderUI();
}

// ── UI ────────────────────────────────────────────────────────
function renderUI() {
  updateStats();
  ['empty-state', 'session-complete', 'card-container', 'progress-bar-wrap'].forEach(id =>
    document.getElementById(id).classList.add('hidden'));
  if (!sessionQueue.length) {
    document.getElementById(stats.total ? 'session-complete' : 'empty-state').classList.remove('hidden');
    return;
  }
  document.getElementById('stats-bar').classList.remove('hidden');
  document.getElementById('progress-bar-wrap').classList.remove('hidden');
  document.getElementById('card-container').classList.remove('hidden');
  showCard(0);
}

function updateStats() {
  document.getElementById('stat-new').textContent      = stats.new;
  document.getElementById('stat-learning').textContent = stats.learning;
  document.getElementById('stat-mastered').textContent = stats.mastered;
}

function showCard(index) {
  if (index >= sessionQueue.length) {
    finishSession();
    return;
  }
  currentIndex = index;
  isFlipped    = false;
  const card = sessionQueue[index];
  document.getElementById('card-question').textContent    = decodeEntities(card.question);
  document.getElementById('card-answer').textContent      = decodeEntities(card.answer);
  document.getElementById('card-explanation').textContent = decodeEntities(card.explanation);
  document.getElementById('card-category').textContent    = card.category || '';
  document.getElementById('card-topic').textContent       = `Dia ${card.day}: ${card.topic || ''}`;

  document.getElementById('flip-card').classList.remove('flipped');
  document.getElementById('rating-buttons').classList.add('hidden');

  const total = sessionQueue.length;
  document.getElementById('progress-text').textContent = `Card ${index + 1} de ${total}${cramMode ? ' (revisão extra)' : ''}`;
  document.getElementById('progress-pct').textContent  = `${Math.round((index / total) * 100)}%`;
  document.getElementById('progress-fill').style.width = `${(index / total) * 100}%`;
}

window.flipCard = function() {
  if (isFlipped) return;
  isFlipped = true;
  document.getElementById('flip-card').classList.add('flipped');
  document.getElementById('rating-buttons').classList.remove('hidden');
};

window.rateCard = async function(rating) {
  const card = sessionQueue[currentIndex];
  if (!card) return;
  // "Errei" volta 3 cards depois, dentro desta mesma sessão
  if (rating === 'again') sessionQueue.splice(currentIndex + 3, 0, card);

  if (!cramMode) {
    try {
      const prev = card.status;
      const { card: updated } = await flashcardApi.review(card.id, rating);
      if (prev !== updated.status) {
        if (stats[prev] !== undefined) stats[prev]--;
        if (stats[updated.status] !== undefined) stats[updated.status]++;
      }
      Object.assign(card, updated);
      updateStats();
    } catch (err) {
      console.warn('Falha ao salvar revisão:', err.message);
    }
  }
  showCard(currentIndex + 1);
};

function finishSession() {
  document.getElementById('card-container').classList.add('hidden');
  document.getElementById('progress-bar-wrap').classList.add('hidden');
  document.getElementById('session-complete').classList.remove('hidden');
}

// Sessão extra com todos os cards, sem alterar a agenda de nenhum
// (antes isto zerava o vencimento do baralho inteiro).
window.restartSession = function() {
  loadSession(true);
};
