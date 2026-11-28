// =============================================================
// replay.js — validação do roteiro lance a lance usado no replay
// animado da simulação (frontend/js/handReplay.js).
// A IA gera { table, replay }; aqui conferimos a ESTRUTURA e o pote é
// recalculado a partir dos "amount" (a IA errava a soma com frequência).
// =============================================================

import { normalizePokerLanguage, validatePokerLanguage } from './pokerLanguage.js';

export const POSITIONS = ['UTG', 'HJ', 'CO', 'BTN', 'SB', 'BB'];
const STREETS = ['preflop', 'flop', 'turn', 'river'];
const ACTIONS = ['post', 'fold', 'check', 'call', 'bet', 'raise', 'allin', 'deal', 'decision'];
// Ações que colocam fichas: "amount" é o TOTAL do ator na street atual.
const BET_ACTIONS = ['post', 'call', 'bet', 'raise', 'allin'];
const MIN_STEPS = 6;
// Uma mão até o river com todos os folds pré-flop passa de 20 passos.
const MAX_STEPS = 30;

const isAmount = (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const fail = (reason) => ({ ok: false, reason });

export function validateReplay(sim) {
  const seats = sim?.table?.seats;
  if (!Array.isArray(seats) || seats.length !== 6) return fail('table.seats deve ter 6 assentos');

  const positions = new Set();
  let hero = null;
  for (const seat of seats) {
    if (!POSITIONS.includes(seat?.pos)) return fail(`posição inválida: ${seat?.pos}`);
    if (positions.has(seat.pos)) return fail(`posição duplicada: ${seat.pos}`);
    positions.add(seat.pos);
    if (!isAmount(seat.stack) || seat.stack <= 0) return fail(`stack inválido em ${seat.pos}`);
    if (seat.hero === true) {
      if (hero) return fail('mais de um hero');
      hero = seat.pos;
    }
  }
  if (!hero) return fail('nenhum hero em table.seats');
  if (sim.table.ante !== undefined && !isAmount(sim.table.ante)) return fail('ante inválido');

  const steps = sim.replay;
  if (!Array.isArray(steps) || steps.length < MIN_STEPS || steps.length > MAX_STEPS) {
    return fail(`replay deve ter entre ${MIN_STEPS} e ${MAX_STEPS} passos`);
  }

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    const at = `passo ${i}`;
    if (!STREETS.includes(step?.street)) return fail(`${at}: street inválida`);
    if (!ACTIONS.includes(step.action)) return fail(`${at}: action inválida (${step.action})`);
    if (!isAmount(step.amount) || !isAmount(step.pot)) return fail(`${at}: amount/pot devem ser números >= 0`);
    if (typeof step.board !== 'string') return fail(`${at}: board deve ser string`);
    if (typeof step.narration !== 'string' || !step.narration.trim()) return fail(`${at}: narration vazia`);
    if (step.action === 'deal') {
      if (step.actor !== null) return fail(`${at}: deal deve ter actor null`);
    } else if (!positions.has(step.actor)) {
      return fail(`${at}: actor inexistente (${step.actor})`);
    }
    if (step.action === 'decision' && i !== steps.length - 1) return fail(`${at}: decision antes do último passo`);
  }

  const last = steps[steps.length - 1];
  if (last.action !== 'decision' || last.actor !== hero) return fail('último passo deve ser decision do hero');

  const illegal = checkBetting(steps);
  if (illegal) return fail(illegal);

  return { ok: true, reason: null };
}

const EPS = 0.01;
const BOARD_SIZE = { flop: 3, turn: 4, river: 5 };
const cardCount = (board) => (board.match(/[♠♥♦♣]/g) || []).length;

// Simula a rodada de apostas e devolve o motivo da primeira ação ilegal (ou null).
// Pega erros que a IA comete de verdade: apostar depois de a street fechar
// (check-check e depois bet), check enfrentando aposta, call sem aposta,
// call com valor diferente da aposta, raise menor que a aposta.
// Também devolve, via `out`, o estado na decisão (para a conta exata).
export function checkBetting(steps, out = {}) {
  const active = new Set(POSITIONS);
  const allin = new Set();
  let street = 'preflop';
  let bets = {};
  let current = 0;
  let acted = new Set();

  const live = () => [...active].filter(p => !allin.has(p));
  const closed = () => active.size <= 1
    || live().every(p => acted.has(p) && Math.abs((bets[p] || 0) - current) < EPS);

  for (let i = 0; i < steps.length; i++) {
    const { action, actor, amount } = steps[i];
    const at = `passo ${i} (${actor || 'deal'} ${action})`;

    if (action === 'deal') {
      const next = steps[i].street;
      if (STREETS.indexOf(next) !== STREETS.indexOf(street) + 1) return `${at}: deal fora de ordem`;
      if (!closed()) return `${at}: carta aberta com apostas pendentes`;
      if (cardCount(steps[i].board) !== BOARD_SIZE[next]) return `${at}: board com número errado de cartas`;
      street = next; bets = {}; current = 0; acted = new Set();
      continue;
    }
    if (steps[i].street !== street) return `${at}: street mudou sem deal`;
    if (!active.has(actor)) return `${at}: jogador já tinha dado fold`;
    if (allin.has(actor)) return `${at}: jogador já está all-in`;

    const mine = bets[actor] || 0;
    if (action === 'decision') {
      if (closed()) return `${at}: decisão com a street já fechada`;
      out.toCall = Math.max(0, current - mine);
      return null;
    }
    if (action === 'post') {
      if (street !== 'preflop') return `${at}: blind fora do pré-flop`;
      bets[actor] = amount;
      current = Math.max(current, amount);
      continue;
    }
    if (closed()) return `${at}: ação depois de a street fechar`;

    if (action === 'fold') {
      active.delete(actor);
    } else if (action === 'check') {
      if (current - mine > EPS) return `${at}: check enfrentando aposta`;
    } else if (action === 'call') {
      if (current - mine <= EPS) return `${at}: call sem aposta para pagar`;
      // A IA costuma escrever o call do blind como incremento (BB com 1bb
      // paga raise para 2.2 → "1.2"). Normaliza para o total da street.
      if (Math.abs(amount + mine - current) <= EPS) steps[i].amount = current;
      else if (Math.abs(amount - current) > EPS) return `${at}: call de ${amount} para uma aposta de ${current}`;
      bets[actor] = current;
    } else if (action === 'bet') {
      if (current > EPS) return `${at}: bet com aposta já feita (seria raise)`;
      if (amount <= 0) return `${at}: bet sem valor`;
      bets[actor] = amount; current = amount; acted = new Set();
    } else if (action === 'raise') {
      if (current <= EPS) return `${at}: raise sem aposta (seria bet)`;
      if (amount <= current + EPS) return `${at}: raise para ${amount} não supera ${current}`;
      bets[actor] = amount; current = amount; acted = new Set();
    } else if (action === 'allin') {
      if (amount > current + EPS) { current = amount; acted = new Set(); }
      bets[actor] = Math.max(mine, amount);
      allin.add(actor);
    }
    acted.add(actor);
  }
  return null;
}

const round1 = (n) => Math.round(n * 10) / 10;

// Números exatos no momento da decisão (a aritmética da IA nos textos de EV
// errava com frequência): pote, quanto o Hero paga, equity necessária e stack.
export function decisionMath(sim) {
  const out = {};
  checkBetting(sim.replay, out);
  const hero = sim.table.seats.find(s => s.hero === true);
  const pot = sim.replay[sim.replay.length - 1].pot;
  let stack = hero.stack - (hero.pos === 'BB' ? Number(sim.table.ante) || 0 : 0);
  let street = 'preflop';
  let bets = {};
  for (const step of sim.replay) {
    if (step.street !== street) { street = step.street; bets = {}; }
    if (BET_ACTIONS.includes(step.action) && step.actor === hero.pos) {
      stack -= Math.max(0, step.amount - (bets[hero.pos] || 0));
      bets[hero.pos] = Math.max(bets[hero.pos] || 0, step.amount);
    }
  }
  const toCall = round1(Math.min(out.toCall || 0, Math.max(0, stack)));
  return {
    pot: round1(pot),
    toCall,
    heroStack: round1(Math.max(0, stack)),
    requiredEquity: toCall > 0 ? Math.round((toCall / (pot + toCall)) * 1000) / 10 : null,
  };
}

// Tipo da ação de uma opção ("B) Bet 4bb" → bet). null = não é uma ação
// ("Check-raise via check", "Check e fold" são planos, não decisões).
export function optionKind(label) {
  const l = String(label).replace(/^[A-Fa-f]\)\s*/, '').trim().toLowerCase();
  if (/^fold\b/.test(l)) return /\b(e|and)\b/.test(l) ? null : 'fold';
  if (/^check\b(?!-)/.test(l)) return /\b(e|and)\b/.test(l) ? null : 'check';
  if (/^call\b/.test(l)) return 'call';
  if (/^bet\b/.test(l)) return 'bet';
  if (/^raise\b/.test(l)) return 'raise';
  if (/^(all-?in|allin|shove|jam)\b/.test(l)) return 'allin';
  return null;
}

// Opções precisam ser ações legais no momento da decisão.
// Enfrentando aposta: fold, call, raise, all-in. Sem aposta: check, bet, all-in.
// "Call Xbb" precisa bater com o valor que o Hero realmente paga.
// A IA erra o valor do call com frequência; o servidor sabe o valor exato,
// então corrige o rótulo em vez de descartar a mão inteira.
export function fixCallAmounts(options, toCall) {
  if (!(toCall > 0) || !Array.isArray(options)) return options;
  return options.map(opt => optionKind(opt) === 'call'
    ? String(opt).replace(/(\d+(?:[.,]\d+)?)(\s*bb)/i, `${toCall}$2`)
    : opt);
}

export function optionsProblem(options, toCall) {
  const legal = toCall > 0 ? ['fold', 'call', 'raise', 'allin'] : ['check', 'bet', 'allin'];
  for (const opt of options) {
    const kind = optionKind(opt);
    if (!kind) return `opção não é uma ação: "${opt}"`;
    if (!legal.includes(kind)) return `opção ilegal ${toCall > 0 ? 'enfrentando aposta' : 'sem aposta'}: "${opt}"`;
    const n = String(opt).match(/(\d+(?:[.,]\d+)?)\s*bb/i);
    if (kind === 'call' && n && Math.abs(parseFloat(n[1].replace(',', '.')) - toCall) > 0.15) {
      return `"${opt}" não bate com os ${toCall}bb a pagar`;
    }
  }
  if (new Set(options.map(o => o.trim().toLowerCase())).size !== options.length) return 'opções repetidas';
  return null;
}

function mathLine({ pot, toCall, heroStack, requiredEquity }) {
  if (toCall > 0) {
    return `Conta exata: pote de ${pot}bb e ${toCall}bb para pagar — o call disputa ${round1(pot + toCall)}bb e precisa de ${requiredEquity}% de equity. Stack do Hero: ${heroStack}bb.`;
  }
  return `Conta exata: pote de ${pot}bb na decisão; stack do Hero: ${heroStack}bb (SPR ≈ ${pot > 0 ? round1(heroStack / pot) : '—'}).`;
}

// Pote após cada passo = ante + o que cada ator acrescentou em relação à
// própria aposta na street. Sobrescreve step.pot e sim.pot.
export function recomputePots(sim) {
  let pot = Number(sim.table?.ante) || 0;
  let street = 'preflop';
  let bets = {};
  for (const step of sim.replay) {
    if (step.street !== street) { street = step.street; bets = {}; }
    if (BET_ACTIONS.includes(step.action) && step.actor) {
      const prev = bets[step.actor] || 0;
      pot += Math.max(0, step.amount - prev);
      bets[step.actor] = Math.max(prev, step.amount);
    }
    step.pot = round1(pot);
  }
  sim.pot = `${round1(pot)}bb`;
}

// Normaliza a narração de cada passo e valida o roteiro.
// Inválido → remove table/replay (o frontend cai na mesa estática) e retorna false,
// para o chamador decidir não cachear a lição.
export function applyReplay(sim, label) {
  if (!sim) return false;

  if (Array.isArray(sim.replay)) {
    for (const step of sim.replay) {
      if (typeof step?.narration === 'string') step.narration = normalizePokerLanguage(step.narration);
    }
  }

  const { ok, reason } = validateReplay(sim);
  if (!ok) {
    console.warn(`[replay] inválido ${label}: ${reason}`);
    delete sim.replay;
    delete sim.table;
    return false;
  }

  recomputePots(sim);
  const math = decisionMath(sim);
  sim.stack = `${math.heroStack}bb`;
  if (sim.analysis) sim.analysis.ev = `${mathLine(math)}\n${sim.analysis.ev || ''}`.trim();
  const terms = new Set(sim.replay.flatMap(step => validatePokerLanguage(step.narration).issues.map(i => i.forbiddenTerm)));
  if (terms.size) console.warn(`[pokerLanguage] replay ${label}:`, [...terms].join(', '));
  return true;
}
