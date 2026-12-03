// =============================================================
// contentBank.js — monta o banco de lições a partir do conteúdo escrito
// à mão em content/ (sem IA). Cada dia vira lessonBank/day_N no Firestore.
//
// content/lessons/day_NN.json → { day, theory, keyPoints, tip, feynman, quiz }
// content/sims/day_NN.json    → { day, sims: { easy[5], medium[5], hard[5] } }
//
// As simulações passam pelas MESMAS checagens que a IA passava (replay legal,
// pote recalculado, opções legais, draws reais, vocabulário) e por outras
// que só fazem sentido no conteúdo fixo (5 variações, mãos distintas, range).
// Qualquer problema bloqueia o seed e o npm test.
// =============================================================

import { readFileSync, existsSync, readdirSync } from 'fs';
import { join, dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { seatsToArray, normalizeAnalysis, validateSim } from './lessonSchema.js';
import { validateReplay, applyReplay, decisionMath, fixCallAmounts, optionsProblem } from './replay.js';
import { drawClaimsProblem, parseCards } from './handFacts.js';
import { normalizePokerLanguage, validatePokerLanguage } from './pokerLanguage.js';
import { NO_REPLAY_DAYS } from './curriculum.js';
import { opensFrom } from './ranges.js';

export const LEVELS = ['easy', 'medium', 'hard'];
export const VARIANTS = 5;
// Versão do formato gravado: a rota só confia em docs com este campo.
export const BANK_VERSION = 1;
// Firestore aceita até 1 MiB por documento; fica uma folga.
const MAX_DOC_BYTES = 900_000;

const here = dirname(fileURLToPath(import.meta.url));
export const CONTENT_DIR = resolve(here, '../../content');

const filled = (s) => typeof s === 'string' && s.trim().length > 0;
const pad = (day) => String(day).padStart(2, '0');

// ── Leitura dos arquivos ───────────────────────────────────────────────────
export function contentFile(kind, day, root = CONTENT_DIR) {
  return join(root, kind, `day_${pad(day)}.json`);
}

export function readContentDay(day, root = CONTENT_DIR) {
  const read = (kind) => {
    const file = contentFile(kind, day, root);
    return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
  };
  return { lesson: read('lessons'), sims: read('sims') };
}

// Dias que têm pelo menos um arquivo em content/.
export function contentDays(root = CONTENT_DIR) {
  const days = new Set();
  for (const kind of ['lessons', 'sims']) {
    const dir = join(root, kind);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir)) {
      const m = f.match(/^day_(\d+)\.json$/);
      if (m) days.add(Number(m[1]));
    }
  }
  return [...days].sort((a, b) => a - b);
}

// ── Vocabulário ────────────────────────────────────────────────────────────
// Só severidade alta bloqueia (as médias, como "dobrar", são ambíguas).
function languageProblems(texts, where) {
  const terms = new Set();
  for (const t of texts) {
    if (typeof t !== 'string') continue;
    for (const i of validatePokerLanguage(t).issues) if (i.severity === 'high') terms.add(i.forbiddenTerm);
  }
  return terms.size ? [`${where}: termos proibidos (${[...terms].join(', ')})`] : [];
}

const collectStrings = (v, acc = []) => {
  if (typeof v === 'string') acc.push(v);
  else if (Array.isArray(v)) v.forEach((x) => collectStrings(x, acc));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => collectStrings(x, acc));
  return acc;
};

// ── Teoria, Feynman e quiz ─────────────────────────────────────────────────
export function checkQuestion(q, where) {
  const problems = [];
  if (!filled(q?.question)) problems.push(`${where}: question vazia`);
  if (!filled(q?.explanation)) problems.push(`${where}: explanation vazia`);
  if (!Array.isArray(q?.options) || q.options.length !== 4) {
    problems.push(`${where}: precisa de exatamente 4 opções`);
    return problems;
  }
  q.options.forEach((o, i) => {
    if (!filled(o) || !o.startsWith(`${'ABCD'[i]}) `)) problems.push(`${where}: opção ${i} deve começar com "${'ABCD'[i]}) "`);
  });
  if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) problems.push(`${where}: correct fora de 0-3`);
  if (new Set(q.options.map((o) => o.slice(3).trim().toLowerCase())).size !== 4) problems.push(`${where}: opções repetidas`);
  return problems;
}

export function buildLesson(lesson) {
  const problems = [];
  const day = lesson?.day;
  const at = `dia ${day}`;
  if (!Number.isInteger(day)) return { lesson: null, problems: ['lição sem "day" inteiro'] };

  const paragraphs = String(lesson.theory || '').split('\n').filter((p) => p.trim());
  if (paragraphs.length < 4 || paragraphs.length > 6) problems.push(`${at}: teoria deve ter 4-6 parágrafos (tem ${paragraphs.length})`);
  if (paragraphs[0] && paragraphs[0].length > 240) problems.push(`${at}: 1º parágrafo da teoria passa de 240 caracteres`);
  if (!Array.isArray(lesson.keyPoints) || lesson.keyPoints.length !== 4 || !lesson.keyPoints.every(filled)) {
    problems.push(`${at}: keyPoints deve ter 4 itens`);
  }
  if (!filled(lesson.tip)) problems.push(`${at}: tip vazia`);

  const f = lesson.feynman;
  if (!filled(f?.explanation) || !filled(f?.example)) problems.push(`${at}: feynman sem explanation/example`);
  if (!Array.isArray(f?.checklist) || f.checklist.length < 3 || f.checklist.length > 5 || !f.checklist.every(filled)) {
    problems.push(`${at}: feynman.checklist deve ter 3-5 itens`);
  }

  const seenQuestions = new Set();
  for (const level of LEVELS) {
    const list = lesson.quiz?.[level];
    if (!Array.isArray(list) || list.length !== VARIANTS) {
      problems.push(`${at}: quiz.${level} deve ter ${VARIANTS} variações`);
      continue;
    }
    list.forEach((q, i) => {
      problems.push(...checkQuestion(q, `${at} quiz.${level}[${i}]`));
      const key = String(q?.question || '').trim().toLowerCase();
      if (seenQuestions.has(key)) problems.push(`${at} quiz.${level}[${i}]: pergunta repetida`);
      seenQuestions.add(key);
    });
    // As 5 variações não podem ter a resposta sempre na mesma letra
    if (new Set(list.map((q) => q?.correct)).size === 1) problems.push(`${at}: quiz.${level} com a resposta certa sempre na mesma letra`);
  }

  problems.push(...languageProblems(collectStrings([lesson.theory, lesson.keyPoints, lesson.tip, lesson.feynman, lesson.quiz]), `${at} lição`));

  const out = {
    theory: lesson.theory, keyPoints: lesson.keyPoints, tip: lesson.tip,
    feynman: f ? { explanation: f.explanation, example: f.example, checklist: f.checklist } : null,
    quiz: lesson.quiz,
  };
  return { lesson: out, problems };
}

// ── Simulações ─────────────────────────────────────────────────────────────
// Hero abre o pote (todos antes dele deram fold) com mão fora do range de
// abertura canônico da posição (utils/ranges.js)?
function rfiProblem(sim) {
  const hero = sim.table?.seats?.find((s) => s.hero === true);
  if (!hero) return null;
  for (const step of sim.replay || []) {
    if (step.street !== 'preflop') break;
    if (['raise', 'allin', 'call', 'bet'].includes(step.action) && step.actor !== hero.pos) return null; // alguém entrou antes
    if (step.actor === hero.pos && step.action === 'raise') {
      return opensFrom(hero.pos, sim.heroHand) === false
        ? `abre ${sim.heroHand} do ${hero.pos} (fora do range de abertura em utils/ranges.js)`
        : null;
    }
  }
  return null;
}

function cardsProblem(sim) {
  const hero = parseCards(sim.heroHand);
  const board = parseCards(sim.board);
  if (hero.length !== 2) return `heroHand inválida: "${sim.heroHand}"`;
  if (![0, 3, 4, 5].includes(board.length)) return `board com ${board.length} cartas`;
  const keys = [...hero, ...board].map((c) => `${c.rank}${c.suit}`);
  if (new Set(keys).size !== keys.length) return 'carta repetida entre a mão e o board';
  return null;
}

const handKey = (hand) => parseCards(hand).map((c) => `${c.rank}${c.suit}`).sort().join('');

// Processa UMA simulação escrita à mão (nunca altera o objeto recebido).
export function buildSim(raw, { withReplay, where }) {
  const sim = normalizeAnalysis(structuredClone(raw));
  const problems = [];
  const bad = (msg) => problems.push(`${where}: ${msg}`);

  const shape = validateSim(sim);
  if (shape !== true) bad(shape);
  for (const k of ['position', 'villainPosition', 'question']) if (!filled(sim[k])) bad(`${k} vazio`);
  if (typeof sim.board !== 'string') bad('board ausente (use "" no pré-flop)');
  if (!filled(sim.analysis?.ev)) bad('analysis.valueReasoning vazio');
  if (!filled(sim.analysis?.gto)) bad('analysis.gto vazio');
  if (!Array.isArray(sim.streets) || !sim.streets.length) bad('streets vazio');
  if (!Array.isArray(sim.options) || sim.options.length < 3 || sim.options.length > 5) bad('precisa de 3 a 5 opções');
  if (problems.length) return { sim: null, problems };

  const cards = cardsProblem(sim);
  if (cards) bad(cards);

  sim.narrative = normalizePokerLanguage(sim.narrative);

  if (withReplay) {
    sim.table = seatsToArray(sim.table);
    const { ok, reason } = validateReplay(sim);
    if (!ok) {
      bad(`replay inválido: ${reason}`);
      return { sim: null, problems };
    }
    const hero = sim.table.seats.find((s) => s.hero === true);
    if (hero.pos !== sim.position) bad(`position "${sim.position}" diferente do assento do Hero (${hero.pos})`);
    const lastBoard = sim.replay[sim.replay.length - 1].board || '';
    if (handKey(lastBoard) !== handKey(sim.board)) bad(`board "${sim.board}" diferente do board na decisão ("${lastBoard}")`);
    const rfi = rfiProblem(sim);
    if (rfi) bad(rfi);

    applyReplay(sim, where); // pote recalculado + "Conta exata" no ev (roda uma vez só)
    const { toCall } = decisionMath(sim);
    sim.options = fixCallAmounts(sim.options, toCall);
    const opt = optionsProblem(sim.options, toCall);
    if (opt) bad(opt);
  } else {
    delete sim.table;
    delete sim.replay;
  }

  const draw = drawClaimsProblem(sim);
  if (draw) bad(draw);
  problems.push(...languageProblems(collectStrings([sim.narrative, sim.question, sim.options, sim.analysis, sim.streets,
    (sim.replay || []).map((s) => s.narration)]), where));

  return { sim, problems };
}

export function buildSims(simsJson) {
  const problems = [];
  const day = simsJson?.day;
  if (!Number.isInteger(day)) return { sims: null, problems: ['simulações sem "day" inteiro'] };
  const withReplay = !NO_REPLAY_DAYS.has(day);
  const sims = {};
  for (const level of LEVELS) {
    const list = simsJson.sims?.[level];
    if (!Array.isArray(list) || list.length !== VARIANTS) {
      problems.push(`dia ${day}: sims.${level} deve ter ${VARIANTS} variações`);
      continue;
    }
    const hands = new Set();
    sims[level] = list.map((raw, i) => {
      const where = `dia ${day} sims.${level}[${i}]`;
      const r = buildSim(raw, { withReplay, where });
      problems.push(...r.problems);
      const key = handKey(raw?.heroHand);
      if (hands.has(key)) problems.push(`${where}: mão do Hero repetida no nível (${raw.heroHand})`);
      hands.add(key);
      return r.sim;
    });
  }
  return { sims, problems };
}

// Documento final de lessonBank/day_N. Uma das duas partes pode faltar
// (as perguntas são escritas antes das simulações).
export function buildLessonBank(lessonJson, simsJson) {
  const problems = [];
  const day = lessonJson?.day ?? simsJson?.day;
  if (lessonJson && simsJson && lessonJson.day !== simsJson.day) problems.push('lição e simulações com "day" diferentes');

  const doc = { day, bankVersion: BANK_VERSION };
  if (lessonJson) {
    const r = buildLesson(lessonJson);
    problems.push(...r.problems);
    Object.assign(doc, r.lesson);
  }
  if (simsJson) {
    const r = buildSims(simsJson);
    problems.push(...r.problems);
    doc.sims = r.sims;
  }
  const bytes = Buffer.byteLength(JSON.stringify(doc));
  if (bytes > MAX_DOC_BYTES) problems.push(`dia ${day}: documento com ${bytes} bytes (limite ${MAX_DOC_BYTES})`);
  return { doc, problems };
}
