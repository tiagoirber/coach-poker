// =============================================================
// lesson.js — Lição completa com todas as funcionalidades
// Visual cards, Feynman, 5 action buttons, streets, 3-tab analysis,
// infinite training FOCADO/GERAL, celebration screen, glossary
// =============================================================

import { fbAuth, CURRICULUM, CATEGORY_COLORS, XP_BY_CATEGORY } from './config.js';
import { claudeApi, progressApi } from './api.js';
import { applyGlossary } from './glossary.js';
import { canReplay, mountReplay } from './handReplay.js';

// Players de replay montados, por sufixo ('easy'|'medium'|'hard'|'inf').
// Um painel pode ser re-renderizado (cache local → exercícios novos); o player
// antigo precisa ser destruído para o timer dele parar.
const activeReplays = {};

function stopReplay(suffix) {
  activeReplays[suffix]?.destroy();
  delete activeReplays[suffix];
}

function startReplay(sim, suffix) {
  stopReplay(suffix);
  const box = document.getElementById(`replay-${suffix}`);
  if (!box) return;
  activeReplays[suffix] = mountReplay(box, sim, {
    // Opções só aparecem na decisão; depois disso continuam visíveis
    onDecision: () => {
      document.getElementById(`sim-actions-${suffix}`)?.classList.remove('hidden');
      document.getElementById(`sim-q-${suffix}`)?.classList.remove('hidden');
      document.getElementById(`sim-sit-${suffix}`)?.classList.remove('hidden');
    },
  });
}

// Fallback quando o CDN do DOMPurify não carrega: escapa em vez de devolver cru.
const escapeHtml = (s) => s.replace(/[&<>"']/g, c => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

// Sanitiza recursivamente todos os campos string de um objeto vindo da IA.
// Strips qualquer HTML — o conteúdo da IA deve ser texto puro; o HTML é
// construído pelos nossos templates, nunca pela IA.
function sanitizeAiData(val) {
  if (typeof val === 'string') {
    return typeof DOMPurify !== 'undefined'
      ? DOMPurify.sanitize(val, { ALLOWED_TAGS: [] })
      : escapeHtml(val);
  }
  if (Array.isArray(val)) return val.map(sanitizeAiData);
  if (val && typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) out[k] = sanitizeAiData(v);
    return out;
  }
  return val;
}

// ── State ─────────────────────────────────────────────────────
let currentTopic   = null;
let lessonData     = null;
let alreadyDone    = false;
let quizState = {
  easy:   { current: 0, answers: {} },
  medium: { current: 0, answers: {} },
  hard:   { current: 0, answers: {} },
};
let simAnswered      = { easy:false, medium:false, hard:false };
let infiniteAnswered = false;
let infiniteDay      = null; // dia sorteado pelo servidor para a mão do Treino ∞
let nextLesson     = null;
// Cancela uma geração de mão em voo se o usuário disparar outra antes do
// resultado chegar (ex: clica FOCADO depois GERAL). Sem isso, a resposta
// tardia da primeira sobrescreveria window._infSim e o usuário responderia
// contra a mão errada.
let infiniteController = null;

// ── Step progression ──────────────────────────────────────────
const STEPS = [
  { id:'theory',      label:'Teoria',     icon:'📖' },
  { id:'feynman',     label:'Feynman',    icon:'🧬' },
  { id:'quiz-easy',   label:'Quiz Fácil', icon:'🧠' },
  { id:'quiz-medium', label:'Quiz Médio', icon:'🧠' },
  { id:'quiz-hard',   label:'Quiz Difícil', icon:'🧠' },
  { id:'sim-easy',    label:'Sim Fácil',  icon:'🎯' },
  { id:'sim-medium',  label:'Sim Médio',  icon:'🎯' },
  { id:'sim-hard',    label:'Sim Difícil',  icon:'🎯' },
  { id:'training',    label:'Treino ∞',   icon:'♾️' },
];
const STEP_NEXT = {
  'theory':     'feynman',
  'feynman':    'quiz-easy',
  'quiz-easy':  'quiz-medium',
  'quiz-medium':'quiz-hard',
  'quiz-hard':  'sim-easy',
  'sim-easy':   'sim-medium',
  'sim-medium': 'sim-hard',
  'sim-hard':   'training',
};
let completedSteps = new Set(['theory']);
let currentStep    = 'theory';

function stepPanelId(stepId) {
  // theory e feynman têm IDs próprios; demais seguem step-{id}
  if (stepId === 'feynman') return 'feynman-section';
  return `step-${stepId}`;
}

function showStep(stepId) {
  document.querySelectorAll('.step-panel').forEach(el => el.classList.remove('active'));
  const target = document.getElementById(stepPanelId(stepId));
  if (target) {
    // re-trigger animação removendo e re-adicionando active no próximo frame
    void target.offsetWidth;
    target.classList.add('active');
  }
  currentStep = stepId;
  updateStepper();
  // não rolamos a página — a etapa surge no mesmo espaço visual
  window.scrollTo({ top: 0, behavior: 'auto' });
}

let stepperPrevDone = new Set();
function updateStepper() {
  const el = document.getElementById('progress-stepper');
  if (!el) return;
  let html = '<div style="display:flex;align-items:flex-start;min-width:max-content;">';
  STEPS.forEach((step, i) => {
    const done    = completedSteps.has(step.id);
    const current = step.id === currentStep;
    let cStyle, lColor, icon;
    if (current) {
      cStyle = 'background:rgba(200,160,69,0.2);border-color:#c8a045;box-shadow:0 0 0 3px rgba(200,160,69,0.18);';
      lColor = '#c8a045'; icon = step.icon;
    } else if (done) {
      cStyle = 'background:rgba(52,211,153,0.2);border-color:#34d399;';
      lColor = '#34d399'; icon = '✓';
    } else {
      cStyle = 'background:rgba(255,255,255,0.03);border-color:rgba(255,255,255,0.1);';
      lColor = 'var(--ink-3)'; icon = '🔒';
    }
    html += `<button type="button" class="step-dot" onclick="goToStep('${step.id}')" aria-label="${step.label}"${current ? ' aria-current="step"' : ''}>
      <div class="${done && stepperPrevDone.size && !stepperPrevDone.has(step.id) ? 'step-pop' : ''}" style="width:30px;height:30px;border-radius:50%;border:2px solid;display:flex;align-items:center;justify-content:center;font-size:var(--fs-xs);flex-shrink:0;${cStyle}">${icon}</div>
      <span style="font-size:var(--fs-xs);color:${lColor};text-align:center;margin-top:3px;line-height:1.2;max-width:60px;">${step.label}</span>
    </button>`;
    if (i < STEPS.length - 1) {
      const lineColor = done ? 'rgba(52,211,153,0.35)' : 'rgba(255,255,255,0.07)';
      html += `<div style="flex:1;height:2px;background:${lineColor};margin-top:14px;min-width:8px;"></div>`;
    }
  });
  html += '</div>';
  stepperPrevDone = new Set(completedSteps);
  el.innerHTML = html;
  // No celular o stepper rola na horizontal: mantém a etapa atual à vista
  el.querySelector('[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
}

window.advanceStep = function(fromStepId) {
  completedSteps.add(fromStepId);
  const nextId = STEP_NEXT[fromStepId];
  if (nextId) {
    showStep(nextId);
  } else {
    updateStepper();
  }
};

window.goToStep = function(stepId) {
  if (stepId === currentStep) return;
  // Progressão linear e bloqueada (golden path #4): só navega para etapas já
  // concluídas. Lição já concluída libera todas (ver checkIfCompleted).
  if (completedSteps.has(stepId)) showStep(stepId);
};

// ── Init ──────────────────────────────────────────────────────
fbAuth.onAuthStateChanged(async (user) => {
  if (!user) return;
  const params = new URLSearchParams(window.location.search);
  const day    = parseInt(params.get('day'));
  if (!day || day < 1 || day > 91) { window.location.href = '/pages/dashboard.html'; return; }
  currentTopic = CURRICULUM.find(t => t.day === day);
  if (!currentTopic) { window.location.href = '/pages/dashboard.html'; return; }
  nextLesson = CURRICULUM.find(t => t.day === day + 1) || null;
  renderHeader();
  await checkIfCompleted();
  await loadLesson();
});

// ── Header ────────────────────────────────────────────────────
function renderHeader() {
  const colors = CATEGORY_COLORS[currentTopic.category];
  document.title = `Dia ${currentTopic.day}: ${currentTopic.title} — Poker Coach`;
  document.getElementById('nav-lesson-title').textContent   = `Dia ${currentTopic.day}: ${currentTopic.title}`;
  document.getElementById('lesson-title').textContent       = currentTopic.title;
  document.getElementById('lesson-description').textContent = currentTopic.description;
  document.getElementById('lesson-day-badge').textContent   = `Dia ${currentTopic.day}`;
  document.getElementById('xp-preview').textContent         = XP_BY_CATEGORY[currentTopic.category];
  const catBadge = document.getElementById('lesson-category-badge');
  catBadge.textContent      = currentTopic.category;
  catBadge.style.background = colors.bg;
  catBadge.style.color      = colors.text;
}

async function checkIfCompleted() {
  try {
    // Só o dia atual — 1 leitura em vez do histórico inteiro
    const { lessons } = await progressApi.getHistory(currentTopic.day);
    alreadyDone = lessons.some(l => l.day === currentTopic.day);
    if (alreadyDone) {
      document.getElementById('btn-complete').classList.add('hidden');
      document.getElementById('already-done-badge').classList.remove('hidden');
      // Lição já concluída: libera navegação completa pelo stepper sem confirmações
      STEPS.forEach(s => completedSteps.add(s.id));
    }
  } catch {}
}

// ── Load lesson ───────────────────────────────────────────────
// Teoria e exercícios saem juntos (são independentes). A teoria vem sempre
// do cache global — a revisita relê o mesmo texto. Os exercícios são novos
// a partir da 2ª visita deste navegador (forceNew).
const EXERCISE_PANELS = ['quiz-easy', 'quiz-medium', 'quiz-hard', 'sim-easy', 'sim-medium', 'sim-hard'];
const visitKey = () => `lesson_visits_${currentTopic.day}`;

function setExercisePanels(html) {
  EXERCISE_PANELS.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  });
}

async function loadLesson() {
  const { day } = currentTopic;
  const exercisesPromise = loadExercises();

  try {
    const { lesson } = await claudeApi.getLesson(day);
    lessonData = { ...sanitizeAiData(lesson), ...(lessonData || {}) };

    document.getElementById('loading-state').classList.add('hidden');
    document.getElementById('lesson-content').classList.remove('hidden');
    renderTheory();
    document.getElementById('tip-text').innerHTML = applyGlossary(lessonData.tip || '');
    // Placeholder só se os exercícios ainda não chegaram
    if (!lessonData.quiz) setExercisePanels('<p class="text-gray-500 animate-pulse text-sm py-6 text-center">⏳ Gerando exercícios...</p>');
    showStep(currentStep);
  } catch (err) {
    document.getElementById('loading-state').innerHTML = `
      <div class="text-center py-20">
        <p class="text-5xl mb-4">⚠️</p>
        <p class="text-red-400 mb-2 font-semibold">Erro ao carregar lição</p>
        <p class="text-gray-500 text-sm mb-6">${sanitizeAiData(err.message || '')}</p>
        <button onclick="location.reload()"
                class="px-6 py-2 rounded-lg text-sm font-semibold"
                style="background:#0e1c10; border:1px solid rgba(255,255,255,0.1); color:#9ca3af;">
          Tentar novamente
        </button>
      </div>`;
  }
  await exercisesPromise;
}

// ── Load exercises (fase 2) ──────────────────────────────────
async function loadExercises() {
  const visitCount = parseInt(localStorage.getItem(visitKey()) || '0', 10);
  try {
    const { exercises } = await claudeApi.getLessonExercises(currentTopic.day, visitCount > 0);
    lessonData = { ...(lessonData || {}), ...sanitizeAiData(exercises) };
    // A visita só conta com os exercícios entregues: um reload após falha
    // não deve virar forceNew.
    localStorage.setItem(visitKey(), visitCount + 1);

    renderQuizCard('easy');
    renderQuizCard('medium');
    renderQuizCard('hard');
    renderSimLevel('easy');
    renderSimLevel('medium');
    renderSimLevel('hard');

    // Se o usuário já avançou para um passo de exercício, re-popula o painel ativo
    const exerciseSteps = new Set([...EXERCISE_PANELS, 'training']);
    if (exerciseSteps.has(currentStep)) showStep(currentStep);
  } catch (err) {
    console.error('Erro ao gerar exercícios:', err.message);
    ['easy', 'medium', 'hard'].forEach(stopReplay);
    setExercisePanels(`
      <div class="text-center py-6">
        <p class="text-red-400 text-sm mb-3">⚠️ Erro ao gerar exercícios</p>
        <button onclick="window.loadExercisesRetry()"
                class="px-4 py-2 rounded-lg text-xs font-semibold"
                style="background:#0e1c10; border:1px solid rgba(255,255,255,0.1); color:#9ca3af;">
          Tentar novamente
        </button>
      </div>`);
  }
}

window.loadExercisesRetry = function() {
  ['easy', 'medium', 'hard'].forEach(stopReplay);
  setExercisePanels('<p class="text-gray-500 animate-pulse text-sm py-6 text-center">⏳ Gerando exercícios...</p>');
  loadExercises();
};

// Registro de respostas: alimenta lessonStats, flashcards e o modo GERAL.
// Falha de rede não pode travar a lição — só fica no console.
function recordAttempt(payload) {
  return progressApi.attempt({ day: currentTopic.day, ...payload })
    .catch(err => console.warn('Falha ao registrar resposta:', err.message));
}

// ── POKER CARDS ───────────────────────────────────────────────
function parseCards(str) {
  if (!str) return [];
  const cards = [];
  const matches = [...str.matchAll(/([AKQJT]|10|[2-9])([♠♥♦♣])/g)];
  for (const m of matches) cards.push({ rank: m[1], suit: m[2] });
  return cards;
}

function cardHtml(rank, suit) {
  const isRed = suit === '♥' || suit === '♦';
  return `<div class="pcard ${isRed ? 'red' : 'blk'}">
    <div class="pc-tl"><span class="pc-rank">${rank}</span><span class="pc-suit-sm">${suit}</span></div>
    <span class="pc-center">${suit}</span>
    <div class="pc-br"><span class="pc-rank">${rank}</span><span class="pc-suit-sm">${suit}</span></div>
  </div>`;
}

function cardsHtml(str) {
  if (!str) return '';
  const cards = parseCards(str);
  if (!cards.length) return `<span class="text-white text-sm font-mono">${str}</span>`;
  return cards.map(c => cardHtml(c.rank, c.suit)).join('');
}

// Renderiza 2 hole cards em leque (fan effect)
function heroCardsHtml(str) {
  const cards = parseCards(str);
  if (!cards.length) return str ? `<span class="text-white text-sm font-mono">${str}</span>` : '';
  if (cards.length === 1) return cardHtml(cards[0].rank, cards[0].suit);
  const [c1, c2] = cards;
  return `<span style="display:inline-block;transform:rotate(-9deg) translateY(10px);margin-right:-28px;z-index:1;position:relative;">${cardHtml(c1.rank, c1.suit)}</span><span style="display:inline-block;transform:rotate(9deg) translateY(10px);z-index:2;position:relative;">${cardHtml(c2.rank, c2.suit)}</span>`;
}

function renderPokerTable(sim) {
  const hasBoard = parseCards(sim.board).length > 0;
  const boardDisplay = hasBoard
    ? cardsHtml(sim.board)
    : `<div class="pcard-back" style="opacity:0.45;"></div>
       <div class="pcard-back" style="opacity:0.45;"></div>
       <div class="pcard-back" style="opacity:0.45;"></div>`;

  return `
    <div class="relative select-none"
         style="border-radius:36px;
                background:linear-gradient(160deg,#4a2800 0%,#6b3e10 40%,#4a2800 70%,#2e1600 100%);
                padding:10px;
                box-shadow:0 24px 64px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,200,120,0.08), inset 0 1px 0 rgba(255,200,120,0.15);">
      <div class="relative overflow-hidden"
           style="border-radius:28px;
                  min-height:270px;
                  background:radial-gradient(ellipse 80% 65% at 50% 45%, #3db861 0%, #2a8a47 35%, #1a6030 65%, #0d3a1a 100%);
                  padding:20px 18px;">
        <div class="absolute inset-0 pointer-events-none"
             style="border-radius:28px;
                    background:repeating-linear-gradient(0deg,transparent,transparent 4px,rgba(255,255,255,0.012) 4px,rgba(255,255,255,0.012) 5px);
                    opacity:0.35;"></div>
        <div class="absolute inset-0 pointer-events-none"
             style="border-radius:28px;
                    border:1px solid rgba(255,255,255,0.06);
                    box-shadow:inset 0 0 60px rgba(0,0,0,0.45);"></div>
        <div class="flex flex-col items-center mb-4">
          <p class="text-xs font-bold tracking-widest uppercase mb-2" style="color:rgba(255,255,255,0.22);">${sim.villainPosition || 'Vilão'}</p>
          <div style="position:relative; width:140px; height:115px; margin:0 auto;">
            <div class="pcard-back" style="position:absolute; left:0; top:0; transform:rotate(-10deg); transform-origin:50% 100%;"></div>
            <div class="pcard-back" style="position:absolute; right:0; top:0; transform:rotate(10deg); transform-origin:50% 100%;"></div>
          </div>
        </div>
        <div class="flex flex-col items-center gap-2 my-1">
          <div class="flex gap-1.5 flex-wrap justify-center">${boardDisplay}</div>
          <div class="text-center rounded-xl px-4 py-1.5"
               style="background:rgba(0,0,0,0.50); border:1px solid rgba(255,255,255,0.09);">
            <div class="text-xs uppercase tracking-wider mb-0.5" style="color:rgba(255,255,255,0.3);">Pote</div>
            <div class="font-black text-2xl" style="color:#fbbf24;">${sim.pot}</div>
          </div>
        </div>
        <div class="flex items-end justify-between mt-4">
          <div class="flex flex-col items-center">
            <div style="display:inline-flex; align-items:flex-end;">${heroCardsHtml(sim.heroHand)}</div>
            <div class="flex items-center gap-1.5 mt-2">
              <div class="w-2 h-2 rounded-full" style="background:#fbbf24; box-shadow:0 0 6px #fbbf24;"></div>
              <p class="text-xs font-bold tracking-wider uppercase" style="color:#fbbf24;">${sim.position}</p>
              <span class="text-xs" style="color:rgba(255,255,255,0.28);">— Você</span>
            </div>
          </div>
          ${sim.stack ? `
          <div class="text-right">
            <div class="text-xs uppercase" style="color:rgba(255,255,255,0.22);">Stack</div>
            <div class="text-sm font-bold" style="color:rgba(255,255,255,0.50);">${sim.stack}</div>
          </div>` : ''}
        </div>
      </div>
    </div>`;
}

// ── ACTION BUTTON TYPE ────────────────────────────────────────
function actionClass(label) {
  // Remove prefixos "A) ", "B) " que a IA às vezes adiciona
  const l = label.replace(/^[A-Za-z]\)\s*/, '').toLowerCase().trim();
  if (l === 'fold')                                        return 'act-btn act-fold';
  if (l === 'check')                                       return 'act-btn act-check';
  if (l.startsWith('call'))                                return 'act-btn act-call';
  if (l === 'all-in' || l === 'all in' || l.startsWith('all-in') || l.startsWith('all in')) return 'act-btn act-allin';
  if (l.startsWith('raise'))                               return 'act-btn act-raise';
  if (l.startsWith('bet'))                                 return 'act-btn act-bet';
  return 'act-btn act-bet';
}

// Resumo da situação na hora da decisão: mão, board, pote e quanto pagar ficam
// ao lado dos botões. Pote e valor a pagar vêm da linha "Conta exata" que o
// servidor prefixa em analysis.ev — nunca da IA.
function situationHtml(sim) {
  const hero = parseCards(sim.heroHand);
  if (!hero.length) return '';
  const board = parseCards(sim.board);
  const ev = sim.analysis?.ev || '';
  const pay = ev.match(/([\d.]+)bb para pagar/);
  const eq  = ev.match(/precisa de ([\d.]+)% de equity/);
  const mini = (cs) => cs.map(c => `<span class="rp-card sit ${c.suit === '♥' || c.suit === '♦' ? 'red' : ''}"><span class="c-tl">${c.rank}<small>${c.suit}</small></span><span class="c-mid">${c.suit}</span></span>`).join('');
  const stats = [
    ['Pote', sim.pot],
    ['A pagar', pay ? `${pay[1]}bb` : null, 'pay'],
    ['Equity necessária', eq ? `${eq[1]}%` : null],
    ['Seu stack', sim.stack],
  ].filter(s => s[1]).map(([k, v, cls]) => `<div class="sit-stat ${cls || ''}"><span>${k}</span><b>${v}</b></div>`).join('');
  const vs = [sim.position, sim.villainPosition].filter(Boolean).join(' vs ');
  return `
    <div class="sit-cards" aria-label="Sua mão${board.length ? ' e o board' : ''}">
      <div class="sit-hand">${mini(hero)}</div>
      ${board.length ? `<div class="sit-board">${mini(board)}</div>` : ''}
    </div>
    <div class="sit-stats">${vs ? `<div class="sit-stat"><span>Posições</span><b>${vs}</b></div>` : ''}${stats}</div>`;
}

// ── SIMULATION RENDERING ──────────────────────────────────────
// Compartilhado pelas simulações da lição (suffix = 'easy'|'medium'|'hard') e
// pelo treino infinito (suffix = 'inf'). answerCall(oi) devolve o onclick da opção.
function simBodyHtml(sim, suffix, answerCall) {
  const analysis = sim.analysis || {};

  const streetsSummary = (sim.streets || []).map(st => `
    <div class="flex gap-2 text-xs leading-relaxed">
      <span class="font-bold whitespace-nowrap" style="color:#c8a045;">${st.name}:</span>
      <span class="text-gray-400">${(st.actions || []).join(' → ')}</span>
    </div>`).join('');

  const narrativeHtml = (sim.narrative || sim.situation || '').split('\n').filter(Boolean)
    .map(p => `<p>${applyGlossary(p)}</p>`).join('');

  const hasReplay = canReplay(sim);
  const topHtml = hasReplay ? `
    <div id="replay-${suffix}" class="mb-4"></div>
    <div id="sim-sit-${suffix}" class="sit-card hidden">${situationHtml(sim)}</div>
    <div id="sim-q-${suffix}" class="hidden rounded-xl p-4 mb-3" style="background:rgba(200,160,69,0.07); border:1px solid rgba(200,160,69,0.25);">
      <p class="text-xs font-bold uppercase tracking-widest mb-2" style="color:#c8a045;">Sua Decisão</p>
      <p class="text-white font-semibold text-sm leading-relaxed">👉 ${sim.question || 'Qual é sua ação?'}</p>
    </div>` : `
    <!-- ══ LAYOUT: MESA + NARRATIVA PARALELOS ══ -->
    <div style="display:flex; flex-wrap:wrap; gap:16px; align-items:flex-start; margin-bottom:16px;">
      <div style="flex:0 0 auto; max-width:100%; overflow-x:auto;">
        ${renderPokerTable(sim)}
      </div>
      <div style="flex:1 1 280px; min-width:0; display:flex; flex-direction:column; gap:12px;">
        <div class="rounded-xl p-4" style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07);">
          <h3 class="text-sm font-bold mb-3 flex items-center gap-2" style="color:#c8a045;">
            <span>📖</span> Como a Mão se Desenvolveu
          </h3>
          <div class="text-gray-300 text-sm leading-loose space-y-3">${narrativeHtml}</div>
          ${streetsSummary ? `
          <details class="mt-4">
            <summary class="text-xs cursor-pointer select-none transition-colors hover:text-gray-300"
                     style="color:var(--ink-3);">📋 Ver resumo das streets</summary>
            <div class="mt-3 space-y-2 pl-3" style="border-left:2px solid rgba(255,255,255,0.07);">
              ${streetsSummary}
            </div>
          </details>` : ''}
        </div>
        <div class="rounded-xl p-4" style="background:rgba(200,160,69,0.07); border:1px solid rgba(200,160,69,0.25);">
          <p class="text-xs font-bold uppercase tracking-widest mb-2" style="color:#c8a045;">Sua Decisão</p>
          <p class="text-white font-semibold text-sm leading-relaxed">👉 ${sim.question || 'Qual é sua ação?'}</p>
        </div>
      </div>
    </div>`;

  return `
    ${topHtml}

    <!-- ══ OPÇÕES (ocultas até a decisão quando há replay) ══ -->
    <div class="flex flex-wrap gap-2 mb-4 ${hasReplay ? 'hidden' : ''}" id="sim-actions-${suffix}">
      ${(sim.options || []).map((opt, oi) => `
        <button onclick="${answerCall(oi)}"
                id="sim-btn-${suffix}-${oi}"
                class="${actionClass(opt)}"
                style="font-size:14px; padding:10px 18px;">
          ${opt}
        </button>`).join('')}
    </div>

    <div id="sim-feedback-${suffix}" class="hidden mb-3"></div>

    <!-- ══ ANÁLISE (hidden until answered) ══ -->
    <div id="sim-analysis-${suffix}" class="hidden">
      <div class="flex gap-1 mb-3 flex-wrap">
        <button onclick="setAnalysisTab('${suffix}','explanation')" id="ana-${suffix}-explanation" class="ana-tab active">📖 Explicação</button>
        <button onclick="setAnalysisTab('${suffix}','ev')"          id="ana-${suffix}-ev"          class="ana-tab">📊 EV</button>
        <button onclick="setAnalysisTab('${suffix}','gto')"         id="ana-${suffix}-gto"         class="ana-tab">⚖️ Solver</button>
      </div>
      <div class="rounded-xl p-4 text-sm" style="background:rgba(5,150,105,0.06); border:1px solid rgba(52,211,153,0.15);">
        <div id="ana-${suffix}-explanation-content" class="text-gray-300 leading-relaxed space-y-2">
          ${(analysis.explanation || '').split('\n').filter(Boolean).map(p => `<p>${applyGlossary(p)}</p>`).join('')}
        </div>
        <div id="ana-${suffix}-ev-content" class="hidden">
          <p class="text-xs font-bold text-green-400 mb-2">VALOR ESPERADO (EV) — contas e estimativas</p>
          <p class="text-gray-300 font-mono text-xs leading-relaxed">${analysis.ev || '—'}</p>
        </div>
        <div id="ana-${suffix}-gto-content" class="hidden">
          <p class="text-xs font-bold text-blue-400 mb-2">COMO UM SOLVER JOGARIA (estimativa qualitativa)</p>
          <p class="text-gray-300 text-sm leading-relaxed">${applyGlossary(analysis.gto || '—')}</p>
        </div>
      </div>
    </div>`;
}

// Pinta os botões, mostra o feedback e revela a análise. Retorna isCorrect.
function revealSimAnswer(sim, suffix, selected, correct) {
  const isCorrect = selected === correct;
  const good  = { bg: 'rgba(5,150,105,0.3)', border: 'rgba(52,211,153,0.6)', color: '#34d399' };
  const bad   = { bg: 'rgba(239,68,68,0.3)', border: 'rgba(239,68,68,0.6)',  color: '#f87171' };
  const paint = (btn, c) => { btn.style.background = c.bg; btn.style.borderColor = c.border; btn.style.color = c.color; };
  const chosen = document.getElementById(`sim-btn-${suffix}-${selected}`);
  chosen?.classList.add(isCorrect ? 'fx-correct' : 'fx-wrong');

  (sim.options || []).forEach((_, oi) => {
    const btn = document.getElementById(`sim-btn-${suffix}-${oi}`);
    if (!btn) return;
    btn.disabled = true;
    if (oi === selected) paint(btn, isCorrect ? good : bad);
    if (oi === correct && !isCorrect) paint(btn, good);
  });

  const correctLabel = (sim.options || [])[correct] || '';
  const feedbackEl   = document.getElementById(`sim-feedback-${suffix}`);
  if (feedbackEl) {
    feedbackEl.innerHTML = isCorrect
      ? `<div class="rounded-xl p-4 flex items-center gap-3"
              style="background:rgba(5,150,105,0.2); border:2px solid rgba(52,211,153,0.5);">
           <span class="text-3xl flex-shrink-0">✅</span>
           <div>
             <p class="font-bold text-lg" style="color:#34d399;">Você acertou!</p>
             <p class="text-sm text-gray-300 mt-0.5">Excelente decisão — veja a análise completa abaixo.</p>
           </div>
         </div>`
      : `<div class="rounded-xl p-4 flex items-center gap-3"
              style="background:rgba(239,68,68,0.15); border:2px solid rgba(239,68,68,0.45);">
           <span class="text-3xl flex-shrink-0">❌</span>
           <div>
             <p class="font-bold text-lg" style="color:#f87171;">Você errou.</p>
             <p class="text-sm text-gray-300 mt-0.5">A ação correta era:
               <strong style="color:#34d399;">${correctLabel}</strong>
             </p>
           </div>
         </div>`;
    feedbackEl.classList.remove('hidden');
  }

  document.getElementById(`sim-analysis-${suffix}`)?.classList.remove('hidden');
  return isCorrect;
}

function renderSimLevel(level) {
  const sim       = lessonData.handSimulations?.[level];
  const container = document.getElementById(`sim-${level}`);
  if (!sim) {
    // Sem esta simulação o aluno não avança (e a difícil é exigida para concluir):
    // oferece gerar só ela de novo.
    stopReplay(level);
    container.innerHTML = `
      <div class="text-center py-6">
        <p class="text-gray-400 text-sm mb-3">Esta simulação não ficou pronta.</p>
        <button onclick="regenerateSim('${level}', this)"
                class="px-4 py-2 rounded-lg text-xs font-semibold"
                style="background:#0e1c10; border:1px solid rgba(255,255,255,0.1); color:#9ca3af;">
          🔄 Gerar esta simulação
        </button>
      </div>`;
    return;
  }
  container.innerHTML = simBodyHtml(sim, level, (oi) => `answerSim('${level}',${oi},${sim.correct})`);
  if (canReplay(sim)) startReplay(sim, level);
  else stopReplay(level);
}

window.regenerateSim = async function(level, btn) {
  btn.disabled = true;
  btn.textContent = '⏳ Gerando simulação...';
  try {
    const { sim } = await claudeApi.practiceHand(currentTopic.day, 'focado', undefined, level);
    lessonData.handSimulations = { ...(lessonData.handSimulations || {}), [level]: sanitizeAiData(sim) };
    simAnswered[level] = false;
    renderSimLevel(level);
  } catch (err) {
    btn.disabled = false;
    btn.textContent = '🔄 Tentar de novo';
    console.warn('Falha ao gerar simulação:', err.message);
  }
};

window.answerSim = function(level, selected, correct) {
  if (simAnswered[level]) return;
  simAnswered[level] = true;
  const sim = lessonData.handSimulations?.[level] || {};
  const isCorrect = revealSimAnswer(sim, level, selected, correct);
  noteResult(isCorrect);
  const recorded = recordAttempt({ kind: 'sim', level, correct: isCorrect });
  // Concluir só aparece depois da simulação difícil — e só depois de o servidor
  // registrar a resposta, que é o que /progress/complete confere.
  if (level === 'hard' && !alreadyDone) {
    recorded.then(() => document.getElementById('btn-complete')?.classList.remove('hidden'));
  }

  const nextStepId = STEP_NEXT[`sim-${level}`];
  if (nextStepId) {
    const isLast  = nextStepId === 'training';
    const label   = isLast ? '♾️ Ir para o Treinamento Infinito →' : 'Próxima etapa →';
    const btnStyle = isLast
      ? 'background:rgba(147,197,253,0.15); border:1px solid rgba(147,197,253,0.3); color:#93c5fd;'
      : 'background:rgba(52,211,153,0.15); border:1px solid rgba(52,211,153,0.3); color:#34d399;';
    const container = document.getElementById(`sim-${level}`);
    const advDiv = document.createElement('div');
    advDiv.className = 'mt-4 pt-4 border-t border-white/5';
    advDiv.innerHTML = `
      <button onclick="this.parentElement.remove(); advanceStep('sim-${level}')"
              class="w-full py-3 rounded-xl text-sm font-bold transition-all hover:opacity-80"
              style="${btnStyle}">
        ${label}
      </button>`;
    container.appendChild(advDiv);
  }
};

// suffix: 'easy' | 'medium' | 'hard' | 'inf'
window.setAnalysisTab = function(suffix, tab) {
  ['explanation','ev','gto'].forEach(t => {
    document.getElementById(`ana-${suffix}-${t}`)?.classList.toggle('active', t === tab);
    document.getElementById(`ana-${suffix}-${t}-content`)?.classList.toggle('hidden', t !== tab);
  });
};


// ── QUIZ ──────────────────────────────────────────────────────
function renderQuizCard(level) {
  const questions = lessonData.quiz?.[level] || [];
  const state     = quizState[level];
  const container = document.getElementById(`quiz-${level}`);
  if (!container) return;

  if (questions.length === 0) {
    container.innerHTML = '<p class="text-gray-500 text-sm text-center py-4">Quiz não disponível.</p>';
    return;
  }

  // Tela de resultado final
  if (state.current >= questions.length) {
    const correct  = Object.values(state.answers).filter(a => a.isCorrect).length;
    const total    = questions.length;
    const emoji    = correct === total ? '🏆' : correct >= Math.ceil(total / 2) ? '👍' : '📚';
    const nextStep = STEP_NEXT[`quiz-${level}`];
    const alreadyAdvanced = completedSteps.has(`quiz-${level}`);
    const advBtn = nextStep && !alreadyAdvanced ? `
      <button onclick="this.style.display='none'; advanceStep('quiz-${level}')"
              class="w-full mt-3 py-3 rounded-xl text-sm font-bold transition-all hover:opacity-80"
              style="background:rgba(52,211,153,0.15); border:1px solid rgba(52,211,153,0.3); color:#34d399;">
        Próxima etapa →
      </button>` : '';
    container.innerHTML = `
      <div class="text-center py-8 rise">
        <p class="text-4xl mb-3">${emoji}</p>
        <p class="text-white font-bold text-xl mb-1">${correct}/${total} corretas</p>
        <p class="text-gray-400 text-sm mb-5">${correct === total ? 'Perfeito! Domínio total.' : correct >= Math.ceil(total/2) ? 'Bom resultado! Continue praticando.' : 'Revise a teoria e tente novamente.'}</p>
        <button onclick="resetQuizLevel('${level}')"
                class="px-5 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-80"
                style="background:rgba(200,160,69,0.15); border:1px solid rgba(200,160,69,0.3); color:#c8a045;">
          🔄 Refazer quiz
        </button>
        ${advBtn}
      </div>`;
    if (!alreadyAdvanced) completedSteps.add(`quiz-${level}`); // marca como completado mas sem avançar ainda
    updateStepper();
    return;
  }

  const qi       = state.current;
  const q        = questions[qi];
  const answered = state.answers[qi];
  const dots     = questions.map((_, i) => {
    const col = i < qi ? '#34d399' : i === qi ? '#c8a045' : 'rgba(255,255,255,0.12)';
    return `<div style="width:8px;height:8px;border-radius:50%;background:${col};"></div>`;
  }).join('');

  container.innerHTML = `
    <div class="rise" style="animation:rise .3s ease forwards;">
      <div class="flex justify-between items-center mb-5">
        <span class="text-xs font-semibold" style="color:var(--ink-3);">Pergunta ${qi+1} de ${questions.length}</span>
        <div class="flex gap-1.5">${dots}</div>
      </div>

      <p class="text-sm font-semibold text-white leading-relaxed mb-5">${q.question}</p>

      <div class="space-y-2 mb-4">
        ${(q.options || []).map((opt, oi) => {
          let bg = 'rgba(255,255,255,0.04)'; let br = 'rgba(255,255,255,0.08)'; let cl = '#d1d5db';
          let extra = '';
          if (answered !== undefined) {
            if (oi === q.correct)                          { bg='rgba(5,150,105,0.18)'; br='rgba(52,211,153,0.5)'; cl='#34d399'; extra='font-semibold'; }
            else if (oi === answered.selected)             { bg='rgba(239,68,68,0.12)'; br='rgba(239,68,68,0.4)';  cl='#f87171'; }
            else                                           { bg='rgba(255,255,255,0.02)'; br='rgba(255,255,255,0.04)'; cl='#4b5563'; }
          }
          const fx = answered !== undefined && oi === answered.selected ? (answered.isCorrect ? 'fx-correct' : 'fx-wrong') : '';
          const click = answered !== undefined ? '' : `onclick="answerQuizCard('${level}',${qi},${oi},${q.correct})"`;
          return `<button ${click} ${answered !== undefined ? 'disabled' : ''}
                    class="w-full text-left text-sm px-4 py-3 rounded-xl transition-all ${extra} ${fx} ${answered === undefined ? 'hover:border-white/20 hover:bg-white/8' : ''}"
                    style="background:${bg}; border:1px solid ${br}; color:${cl}; cursor:${answered !== undefined ? 'default' : 'pointer'};">
            ${opt}
          </button>`;
        }).join('')}
      </div>

      ${answered !== undefined ? (() => {
          const isLast   = qi + 1 >= questions.length;
          const nextSt   = STEP_NEXT[`quiz-${level}`];
          const skipResult = isLast && nextSt;
          const btnLabel = !isLast ? 'Próxima pergunta →'
                         : skipResult ? 'Próxima etapa →'
                         : 'Ver resultado →';
          const btnClick = skipResult
            ? `this.style.display='none'; advanceStep('quiz-${level}')`
            : `nextQuizCard('${level}')`;
          return `
        <div class="rounded-xl p-4 mb-4" style="background:rgba(255,255,255,0.03); border-left:3px solid ${answered.isCorrect ? '#34d399' : '#f87171'};">
          <p class="text-sm font-bold mb-2 ${answered.isCorrect ? 'text-green-400' : 'text-red-400'}">
            ${answered.isCorrect ? '✅ Correto!' : '❌ Incorreto'}
          </p>
          <p class="text-gray-400 text-sm leading-relaxed">💡 ${q.explanation || ''}</p>
        </div>
        <button onclick="${btnClick}"
                class="w-full py-3 rounded-xl text-sm font-bold transition-all hover:opacity-80"
                style="background:${skipResult ? 'rgba(52,211,153,0.15)' : 'rgba(200,160,69,0.15)'}; border:1px solid ${skipResult ? 'rgba(52,211,153,0.3)' : 'rgba(200,160,69,0.3)'}; color:${skipResult ? '#34d399' : '#c8a045'};">
          ${btnLabel}
        </button>`;
        })() : ''}
    </div>`;
}

window.answerQuizCard = function(level, qi, selected, correct) {
  if (quizState[level].answers[qi] !== undefined) return;
  const isCorrect = selected === correct;
  quizState[level].answers[qi] = { selected, isCorrect };
  noteResult(isCorrect);
  renderQuizCard(level);

  const q = lessonData.quiz?.[level]?.[qi];
  if (q) {
    recordAttempt({
      kind: 'quiz', level, correct: isCorrect,
      card: {
        question:    q.question,
        answer:      (q.options?.[q.correct] || '').replace(/^[A-F]\)\s*/, ''),
        explanation: q.explanation || '',
      },
    });
  }
};

window.nextQuizCard = function(level) {
  quizState[level].current++;
  renderQuizCard(level);
};

window.resetQuizLevel = function(level) {
  quizState[level] = { current: 0, answers: {} };
  renderQuizCard(level);
};


// ── THEORY ────────────────────────────────────────────────────
function renderTheory() {
  const theoryEl = document.getElementById('theory-text');
  const paras = (lessonData.theory || '').split('\n').filter(p => p.trim());
  // 1º parágrafo curto = ideia central em destaque; "Exemplo:" vira cartão.
  // Teorias antigas (parágrafos longos) caem no estilo comum.
  theoryEl.innerHTML = paras.map((p, i) => {
    const ex = p.match(/^\s*Exemplo\s*:\s*(.*)$/is);
    if (ex) return `<div class="th-example"><p class="th-ex-label">Exemplo</p><p>${applyGlossary(ex[1])}</p></div>`;
    if (i === 0 && p.length <= 240) return `<p class="th-lead">${applyGlossary(p)}</p>`;
    return `<p class="th-p">${applyGlossary(p)}</p>`;
  }).join('');

  const kpEl = document.getElementById('key-points');
  kpEl.innerHTML = (lessonData.keyPoints || []).map(pt => `
    <li class="th-point"><span aria-hidden="true">▸</span><span>${applyGlossary(pt)}</span></li>`).join('');
}

// ── FEYNMAN ───────────────────────────────────────────────────
// Dias no banco de lições: o servidor devolve o gabarito (explicação e exemplo
// modelo + checklist) e o aluno se autoavalia. Dias fora do banco: a IA avalia.
// A etapa avança sempre: nada aqui trava o aluno.
const FEYNMAN_MIN = 40;

function feynmanModelHtml(model) {
  const items = (model.checklist || []).map((item) => `
    <label class="flex items-start gap-3 py-2 text-sm text-gray-300 cursor-pointer" style="min-height:44px;">
      <input type="checkbox" class="mt-1 w-4 h-4 flex-shrink-0" onchange="updateFeynmanSelf()">
      <span>${applyGlossary(item)}</span>
    </label>`).join('');
  return `
    <div>
      <p class="font-semibold" style="color:#93c5fd;">✅ Feynman registrado: compare com o gabarito</p>
      <div class="mt-4 rounded-xl p-4" style="background:rgba(147,197,253,0.06); border:1px solid rgba(147,197,253,0.18);">
        <p class="text-xs font-bold uppercase tracking-widest mb-2" style="color:#93c5fd;">Explicação-modelo</p>
        <p class="text-sm text-gray-300 leading-relaxed">${applyGlossary(model.explanation)}</p>
        <p class="text-xs font-bold uppercase tracking-widest mt-4 mb-2" style="color:#93c5fd;">Exemplo-modelo</p>
        <p class="text-sm text-gray-300 leading-relaxed">${applyGlossary(model.example)}</p>
      </div>
      <p class="text-xs font-bold uppercase tracking-widest mt-5 mb-1" style="color:var(--gold);">Sua explicação cobriu estes pontos?</p>
      <div id="feynman-checklist">${items}</div>
      <p id="feynman-self" class="text-xs mt-2" style="color:var(--ink-2);">Marque os pontos que você cobriu.</p>
      <button onclick="advanceStep('feynman'); this.remove();"
              class="w-full mt-4 py-3 rounded-xl text-sm font-bold transition-all hover:opacity-80"
              style="background:rgba(147,197,253,0.15); border:1px solid rgba(147,197,253,0.3); color:#93c5fd;">
        Continuar para o Quiz →
      </button>
    </div>`;
}

window.updateFeynmanSelf = function() {
  const boxes = [...document.querySelectorAll('#feynman-checklist input[type=checkbox]')];
  const done = boxes.filter((b) => b.checked).length;
  const msg = done === boxes.length ? 'Você cobriu todos os pontos. 👏'
    : done * 2 >= boxes.length ? `Você cobriu ${done} de ${boxes.length} pontos.`
    : `Você cobriu ${done} de ${boxes.length} pontos: vale reler a teoria antes do quiz.`;
  document.getElementById('feynman-self').textContent = msg;
};

window.submitFeynman = async function() {
  const explanation = document.getElementById('feynman-1').value.trim();
  const example     = document.getElementById('feynman-2').value.trim();
  const errorEl     = document.getElementById('feynman-error');
  const btn         = document.getElementById('feynman-btn');

  if (explanation.length < FEYNMAN_MIN || example.length < FEYNMAN_MIN) {
    errorEl.textContent = `Escreva pelo menos ${FEYNMAN_MIN} caracteres em cada resposta — explicar com suas palavras é o que fixa o conceito.`;
    errorEl.classList.remove('hidden');
    return;
  }
  errorEl.classList.add('hidden');
  btn.disabled = true;
  btn.textContent = '⏳ Enviando...';

  let result = null;
  let model = null;
  try {
    const res = await claudeApi.feynman(currentTopic.day, explanation, example);
    if (res.feynman) model = sanitizeAiData(res.feynman);
    else result = sanitizeAiData(res.result);
  } catch (err) {
    console.warn('Avaliação Feynman indisponível:', err.message);
  }

  const section = document.getElementById('feynman-section');
  if (model) {
    section.innerHTML = feynmanModelHtml(model);
    section.style.background = 'rgba(147,197,253,0.04)';
    section.style.borderColor = 'rgba(147,197,253,0.2)';
    completedSteps.add('feynman');
    updateStepper();
    return;
  }
  const ok = result?.verdict === 'ok';
  const color = !result ? '#9ca3af' : ok ? '#34d399' : '#fbbf24';
  section.innerHTML = `
    <div class="flex items-start gap-3">
      <span class="text-2xl">${!result ? '✅' : ok ? '✅' : '📝'}</span>
      <div class="flex-1">
        <p class="font-semibold" style="color:${color};">
          ${!result ? 'Feynman registrado' : `Feynman: ${result.score}/10 — ${ok ? 'compreensão correta' : 'vale revisar'}`}
        </p>
        <p class="text-sm text-gray-300 mt-1 leading-relaxed">${result ? applyGlossary(result.feedback) : 'Não foi possível avaliar agora. Siga para o quiz.'}</p>
        ${result?.misconception ? `<p class="text-xs mt-2" style="color:#fbbf24;">⚠️ Ponto de atenção: ${result.misconception}</p>` : ''}
        <button onclick="advanceStep('feynman'); this.remove();"
                class="w-full mt-4 py-3 rounded-xl text-sm font-bold transition-all hover:opacity-80"
                style="background:rgba(147,197,253,0.15); border:1px solid rgba(147,197,253,0.3); color:#93c5fd;">
          Continuar para o Quiz →
        </button>
      </div>
    </div>`;
  section.style.background = ok ? 'rgba(5,150,105,0.08)' : 'rgba(255,255,255,0.03)';
  section.style.borderColor = ok ? 'rgba(52,211,153,0.2)' : 'rgba(251,191,36,0.2)';
  // Libera o Quiz Fácil no stepper já agora; o botão leva até ele
  completedSteps.add('feynman');
  updateStepper();
};

// ── Acertos seguidos ───────────────────────────────────────────
let correctRun = 0;
function noteResult(isCorrect) {
  correctRun = isCorrect ? correctRun + 1 : 0;
  const pill = document.getElementById('streak-pill');
  if (!pill) return;
  pill.classList.toggle('hidden', correctRun < 3);
  pill.textContent = `🔥 ${correctRun} acertos seguidos`;
}

// ── Atalhos de teclado ─────────────────────────────────────────
// 1-6 escolhem a opção da etapa atual; Enter aciona o botão de avançar.
function visibleOptionButtons() {
  const step = currentStep || '';
  const level = step.split('-')[1];
  let sel = null;
  if (step.startsWith('quiz-'))      sel = `#quiz-${level} button[onclick^="answerQuizCard"]`;
  else if (step.startsWith('sim-'))  sel = `#sim-actions-${level}:not(.hidden) button`;
  else if (step === 'training')      sel = '#infinite-hand button[onclick^="answerInfiniteHand"]';
  return sel ? [...document.querySelectorAll(sel)].filter(b => !b.disabled && b.getClientRects().length) : [];
}

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
  if (/^[1-6]$/.test(e.key)) {
    visibleOptionButtons()[Number(e.key) - 1]?.click();
  } else if (e.key === 'Enter') {
    if (e.target.closest?.('button, a, summary')) return; // Enter já aciona o elemento focado
    const next = [...document.querySelectorAll('.step-panel.active button')]
      .find(b => /Próxima|Continuar|Ver resultado|Treinamento Infinito|Entendi/i.test(b.textContent) && b.getClientRects().length);
    next?.click();
  }
});

// ── INFINITE TRAINING ─────────────────────────────────────────
window.startInfiniteHand = async function(mode) {
  // Cancela qualquer geração anterior ainda em voo
  if (infiniteController) infiniteController.abort();
  infiniteController = new AbortController();
  const controller = infiniteController;

  // Destaca visualmente o botão ativo
  document.getElementById('btn-mode-focado')?.classList.remove('active-focado', 'active-geral');
  document.getElementById('btn-mode-geral')?.classList.remove('active-focado', 'active-geral');
  document.getElementById(`btn-mode-${mode}`)?.classList.add(`active-${mode}`);

  stopReplay('inf');
  const exEl = document.getElementById('infinite-hand');
  exEl.classList.remove('hidden');
  exEl.innerHTML = '<p class="text-gray-500 animate-pulse text-sm py-6 text-center">⏳ Gerando uma nova mão difícil...</p>';
  infiniteAnswered = false;

  try {
    // No modo GERAL o servidor escolhe o dia (peso maior para onde você mais erra)
    const { sim, day, topicTitle } = await claudeApi.practiceHand(currentTopic.day, mode, controller.signal);
    // Se outra chamada substituiu este controller, descarta a resposta tardia
    if (controller.signal.aborted) return;
    infiniteDay = day;
    renderInfiniteHand(sanitizeAiData(sim), sanitizeAiData(topicTitle || ''), mode);
  } catch (err) {
    // AbortError é cancelamento intencional — não mostrar erro
    if (err.name === 'AbortError' || controller.signal.aborted) return;
    exEl.innerHTML = `
      <div class="rounded-xl p-4 text-sm" style="background:rgba(239,68,68,0.08); border:1px solid rgba(239,68,68,0.25); color:#fca5a5;">
        ❌ Não foi possível gerar a mão. Tente novamente.
        <button onclick="startInfiniteHand('${mode}')" class="block mt-3 text-xs underline">🔄 Tentar de novo</button>
      </div>`;
  }
};

function renderInfiniteHand(sim, topicTitle, mode) {
  const exEl = document.getElementById('infinite-hand');

  const modeTag  = mode === 'focado' ? '🎯 FOCADO' : '🌐 GERAL';
  const modeStyle = mode === 'focado'
    ? 'background:rgba(52,211,153,0.15);color:#34d399;'
    : 'background:rgba(147,197,253,0.15);color:#93c5fd;';

  exEl.innerHTML = `
    <div class="flex items-center gap-2 mb-3 flex-wrap">
      <span class="text-xs font-bold px-2 py-0.5 rounded" style="${modeStyle}">${modeTag}</span>
      <span class="text-xs text-gray-400">${topicTitle}</span>
      <span class="text-xs font-bold ml-auto px-2 py-0.5 rounded" style="background:rgba(239,68,68,0.15);color:#f87171;">DIFÍCIL</span>
    </div>

    ${simBodyHtml(sim, 'inf', (oi) => `answerInfiniteHand(${oi},${sim.correct})`)}

    <button onclick="startInfiniteHand('${mode}')"
            class="w-full mt-5 py-3 rounded-xl text-sm font-bold transition-all hover:opacity-80"
            style="background:rgba(200,160,69,0.15); border:1px solid rgba(200,160,69,0.3); color:#c8a045;">
      🔄 Gerar nova mão
    </button>`;

  window._infSim = sim;
  if (canReplay(sim)) startReplay(sim, 'inf');
}

window.answerInfiniteHand = function(selected, correct) {
  if (infiniteAnswered) return;
  infiniteAnswered = true;
  const isCorrect = revealSimAnswer(window._infSim || {}, 'inf', selected, correct);
  noteResult(isCorrect);
  if (infiniteDay) {
    progressApi.attempt({ day: infiniteDay, kind: 'practice', correct: isCorrect })
      .catch(err => console.warn('Falha ao registrar resposta:', err.message));
  }
};

// ── COMPLETE LESSON ───────────────────────────────────────────
window.completeLesson = async function() {
  if (alreadyDone) return;
  const btn = document.getElementById('btn-complete');
  btn.disabled    = true;
  btn.textContent = 'Salvando...';
  try {
    const result = await progressApi.complete(currentTopic.day);
    alreadyDone = true;
    btn.classList.add('hidden');
    document.getElementById('already-done-badge').classList.remove('hidden');
    showCelebration(result.xpGained, result.newStreak);
  } catch (err) {
    btn.disabled    = false;
    btn.textContent = `✅ Concluir Lição (+${XP_BY_CATEGORY[currentTopic.category]} XP)`;
    if (err.data?.stepsIncomplete) {
      alert(err.message);
    } else if (err.data?.completedAt || err.message.includes('já foi concluída')) {
      alreadyDone = true;
      btn.classList.add('hidden');
      document.getElementById('already-done-badge').classList.remove('hidden');
    }
  }
};

// ── CELEBRATION ───────────────────────────────────────────────
function showCelebration(xp, streak) {
  document.getElementById('cel-xp').textContent = `+${xp} XP`;
  document.getElementById('cel-streak').textContent = streak > 1 ? `${streak} dias seguidos 🔥` : '';
  if (nextLesson) {
    document.getElementById('cel-next-title').textContent = `Dia ${nextLesson.day}: ${nextLesson.title}`;
    document.getElementById('cel-next').classList.remove('hidden');
  } else {
    document.getElementById('cel-next').classList.add('hidden');
  }
  document.getElementById('celebration-overlay').classList.remove('hidden');
  spawnConfetti();
}

function spawnConfetti() {
  const container = document.getElementById('confetti-container');
  const colors = ['#c8a045','#34d399','#60a5fa','#f87171','#fbbf24','#a78bfa'];
  for (let i = 0; i < 60; i++) {
    const div = document.createElement('div');
    const color = colors[Math.floor(Math.random() * colors.length)];
    const size  = 6 + Math.random() * 8;
    div.style.cssText = `
      position:absolute; width:${size}px; height:${size}px;
      background:${color}; border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
      left:${Math.random() * 100}%; top:-20px;
      animation:confetti-fall ${2 + Math.random() * 3}s ease-in ${Math.random() * 2}s forwards;
    `;
    container.appendChild(div);
  }
  setTimeout(() => container.innerHTML = '', 5500);
}

window.closeCelebration = function() {
  document.getElementById('celebration-overlay').classList.add('hidden');
  window.location.href = '/pages/dashboard.html';
};

window.goNextLesson = function() {
  if (nextLesson) window.location.href = `/pages/lesson.html?day=${nextLesson.day}`;
  else window.location.href = '/pages/dashboard.html';
};
