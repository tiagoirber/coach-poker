// =============================================================
// dashboard.js — Lógica da tela principal
//
// Responsabilidades:
//  - Carregar e exibir progresso do usuário
//  - Renderizar o currículo de 90 lições com status
//  - Filtrar lições por semana
//  - Exibir leaderboard
// =============================================================

import { userApi, progressApi } from './api.js';
import { fbAuth, CURRICULUM, CATEGORY_COLORS, XP_BY_CATEGORY } from './config.js';

// Estado local da página
let completedDays = new Set(); // Dias já concluídos pelo usuário
let currentFilter = 'all';    // Filtro de semana ativo

// ── Inicialização ─────────────────────────────────────────────
// Aguarda o Firebase confirmar o login antes de carregar dados
fbAuth.onAuthStateChanged(async (user) => {
  if (!user) return; // auth.js já redireciona se não logado

  // /users/me primeiro: é ele que cria o perfil se o login não conseguiu criar,
  // e sem perfil /progress/me responde 404. O resto vai em paralelo.
  await loadUserData();
  await Promise.all([
    loadProgress(),
    loadLeaderboard(),
  ]);

  renderContinue();
  renderCurriculum();
  buildWeekFilter();
});

// ── Carrega dados do usuário ──────────────────────────────────
async function loadUserData() {
  try {
    const { user: data } = await userApi.getMe();

    // Atualiza navbar
    document.getElementById('nav-email').textContent   = data.email;
    document.getElementById('user-avatar').textContent = (data.name || '?')[0].toUpperCase();
    document.getElementById('welcome-name').textContent = data.name?.split(' ')[0] || 'jogador';

    // Mostra link admin se for administrador
    if (data.role === 'admin') {
      document.getElementById('admin-link')?.classList.remove('hidden');
    }
  } catch (err) {
    console.error('Erro ao carregar usuário:', err.message);
  }
}

// ── Carrega progresso ─────────────────────────────────────────
async function loadProgress() {
  try {
    // Carrega resumo e histórico em paralelo
    const [{ progress }, { lessons }] = await Promise.all([
      progressApi.getMe(),
      progressApi.getHistory(),
    ]);

    // Marca os dias concluídos no Set local
    completedDays = new Set(lessons.map(l => l.day));
    // Limpa a cópia local antiga (o modo GERAL do Treino ∞ agora sorteia no servidor)
    try { localStorage.removeItem('completedDays'); } catch {}

    // Atualiza cards de estatísticas
    document.getElementById('current-day').textContent     = progress.currentDay;
    document.getElementById('stat-xp').textContent         = progress.totalXP.toLocaleString('pt-BR');
    document.getElementById('stat-streak').textContent     = `${progress.streak} 🔥`;
    document.getElementById('stat-completed').textContent  = progress.completedLessons;
    document.getElementById('stat-remaining').textContent  = Math.max(0, 90 - Math.min(progress.completedLessons, 90));

    // Barra de progresso geral
    const pct = progress.percentComplete;
    document.getElementById('progress-pct').textContent    = `${pct}%`;
    document.getElementById('progress-bar').style.width    = `${pct}%`;
  } catch (err) {
    console.error('Erro ao carregar progresso:', err.message);
  }
}

// ── Carrega leaderboard ───────────────────────────────────────
async function loadLeaderboard() {
  try {
    const { ranking } = await progressApi.getLeaderboard();
    const container   = document.getElementById('leaderboard');
    const uid         = fbAuth.currentUser?.uid;

    const medals = ['🥇', '🥈', '🥉'];

    container.innerHTML = '';
    ranking.forEach((entry) => {
      const isMe = entry.uid === uid;
      const row  = document.createElement('div');
      row.className = `flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${isMe ? 'ring-1 ring-yellow-500/30' : ''}`;
      row.style.background = isMe ? 'rgba(200,160,69,0.08)' : '#112413';

      const medal = document.createElement('span');
      medal.className = 'text-lg w-6 text-center';
      medal.textContent = medals[entry.position - 1] || entry.position;

      const info = document.createElement('div');
      info.className = 'flex-1 min-w-0';

      const name = document.createElement('p');
      name.className = `text-sm font-medium truncate ${isMe ? 'text-yellow-400' : 'text-white'}`;
      // textContent evita XSS — entry.name vem do Firestore e pode conter HTML injetado
      name.textContent = (entry.name || 'Anônimo') + (isMe ? ' (você)' : '');

      const streak = document.createElement('p');
      streak.className = 'text-xs text-gray-500';
      streak.textContent = `${entry.streak} dias seguidos 🔥`;

      const xp = document.createElement('span');
      xp.className = 'text-xs font-bold';
      xp.style.color = '#c8a045';
      xp.textContent = `${entry.totalXP} XP`;

      info.append(name, streak);
      row.append(medal, info, xp);
      container.appendChild(row);
    });

    if (ranking.length === 0) {
      container.innerHTML = '<p class="text-center text-sm text-gray-500 py-4">Sem dados ainda.</p>';
    }
  } catch (err) {
    console.error('Erro ao carregar ranking:', err.message);
  }
}

// ── Renderiza a lista de lições ───────────────────────────────
function lessonRow(topic, isNext) {
    const done    = completedDays.has(topic.day);
    const colors  = CATEGORY_COLORS[topic.category];

    return `
      <div role="button" tabindex="0" class="lesson-row flex items-center gap-3 rounded-lg px-4 py-3 transition-colors cursor-pointer hover:bg-white/5"
           style="background:#112413; border:1px solid ${done ? 'rgba(5,150,105,0.3)' : isNext ? 'rgba(200,160,69,0.2)' : 'rgba(255,255,255,0.04)'}; min-height:var(--tap);"
           onclick="openLesson(${topic.day})"
           onkeydown="if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openLesson(${topic.day}); }">

        <!-- Ícone de status -->
        <div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm"
             style="background:${done ? 'rgba(5,150,105,0.2)' : isNext ? 'rgba(200,160,69,0.15)' : 'rgba(255,255,255,0.05)'};">
          ${done ? '✅' : isNext ? '▶' : `<span style="color:var(--ink-3);font-size:var(--fs-xs);">${topic.day}</span>`}
        </div>

        <!-- Título e descrição -->
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium ${done ? 'text-gray-400 line-through' : isNext ? 'text-white' : 'text-gray-300'} truncate">
            ${topic.title}
          </p>
          <p class="text-xs text-gray-500 truncate">${topic.description}</p>
        </div>

        <!-- Badge de categoria -->
        <span class="text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0 hidden sm:inline"
              style="background:${colors.bg}; color:${colors.text};">
          ${topic.category}
        </span>
      </div>`;
}

function renderCurriculum() {
  const container = document.getElementById('lessons-list');
  const filtered  = currentFilter === 'all'
    ? CURRICULUM
    : CURRICULUM.filter(t => t.week === parseInt(currentFilter));

  // Pré-calcula o primeiro dia não concluído em O(n)
  const nextTopic = filtered.find(t => !completedDays.has(t.day));
  const firstIncompleteDay = nextTopic?.day;

  const byWeek = new Map();
  filtered.forEach(t => { if (!byWeek.has(t.week)) byWeek.set(t.week, []); byWeek.get(t.week).push(t); });

  // Só a semana da próxima lição abre sozinha; com filtro, a semana filtrada abre
  container.innerHTML = [...byWeek].map(([week, topics]) => {
    const doneCount = topics.filter(t => completedDays.has(t.day)).length;
    const open = currentFilter !== 'all' || week === nextTopic?.week;
    return `
      <details class="week-group" ${open ? 'open' : ''}>
        <summary class="week-summary">
          <span>Semana ${week}</span>
          <span class="week-count ${doneCount === topics.length ? 'done' : ''}">${doneCount}/${topics.length} concluídas</span>
        </summary>
        <div class="week-lessons space-y-2">
          ${topics.map(t => lessonRow(t, !completedDays.has(t.day) && t.day === firstIncompleteDay)).join('')}
        </div>
      </details>`;
  }).join('');
}

// ── Próxima lição em destaque ─────────────────────────────────
function renderContinue() {
  const next = CURRICULUM.find(t => !completedDays.has(t.day));
  const btn  = document.getElementById('continue-btn');
  const set  = (id, text) => { document.getElementById(id).textContent = text; };

  if (!next) {
    set('continue-heading', 'Currículo concluído');
    set('continue-title', 'Você terminou os 90 dias');
    set('continue-desc', 'Revise qualquer lição quando quiser, ou use o Treinamento Infinito para manter o ritmo.');
    set('continue-cat', '');
    set('continue-xp', '');
    btn.textContent = 'Revisar lições';
    btn.onclick = () => document.getElementById('lessons-list').scrollIntoView({ behavior: 'smooth' });
    btn.disabled = false;
    return;
  }

  const colors = CATEGORY_COLORS[next.category];
  set('continue-title', `Dia ${next.day}: ${next.title}`);
  set('continue-desc', next.description);
  const cat = document.getElementById('continue-cat');
  cat.textContent = next.category;
  if (colors) { cat.style.background = colors.bg; cat.style.color = colors.text; }
  set('continue-xp', `+${XP_BY_CATEGORY[next.category] ?? 25} XP ao concluir`);
  btn.textContent = completedDays.size === 0 ? 'Começar' : 'Continuar';
  btn.onclick = () => window.openLesson(next.day);
  btn.disabled = false;
}

// ── Filtro por semana ─────────────────────────────────────────
function buildWeekFilter() {
  const weeks  = [...new Set(CURRICULUM.map(t => t.week))].sort((a, b) => a - b);
  const select = document.getElementById('week-filter');

  weeks.forEach(w => {
    const opt   = document.createElement('option');
    opt.value   = w;
    opt.textContent = `Semana ${w}`;
    select.appendChild(opt);
  });
}

window.filterWeek = function(value) {
  currentFilter = value;
  renderCurriculum();
};

// ── Navega para a página da lição ─────────────────────────────
window.openLesson = function(day) {
  window.location.href = `/pages/lesson.html?day=${day}`;
};

// ── Menu do usuário: abre por clique/toque/teclado (hover não existe no celular) ──
window.toggleUserMenu = function() {
  const menu = document.getElementById('user-menu');
  const open = menu.classList.toggle('open');
  document.getElementById('user-avatar').setAttribute('aria-expanded', String(open));
};
function closeUserMenu() {
  document.getElementById('user-menu')?.classList.remove('open');
  document.getElementById('user-avatar')?.setAttribute('aria-expanded', 'false');
}
document.addEventListener('click', (e) => { if (!e.target.closest('#user-menu-wrap')) closeUserMenu(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeUserMenu(); });
