// =============================================================
// lessonSchema.js — JSON Schemas enviados à IA (structured outputs) e
// validadores do que o schema não consegue garantir.
//
// Structured outputs garante JSON válido com as chaves certas, mas não
// aceita minimum/maximum/minLength nem limites de array. Por isso
// "correct" dentro do range, quantidade de opções e textos não vazios
// são conferidos aqui — um item inválido não vai para a tela nem para o
// cache global.
// =============================================================

import { POSITIONS } from './replay.js';

const str = { type: 'string' };
const num = { type: 'number' };
const int = { type: 'integer' };
const strArray = { type: 'array', items: str };

// Todo objeto precisa de additionalProperties:false e de todas as chaves em required.
function obj(properties) {
  return { type: 'object', properties, required: Object.keys(properties), additionalProperties: false };
}

const QUESTION = obj({ question: str, options: strArray, correct: int, explanation: str });

export const THEORY_SCHEMA = obj({ theory: str, keyPoints: strArray, tip: str });

// Revisão de fatos: só trechos exatos a trocar (ver pokerFacts.js).
export const FACT_REVIEW_SCHEMA = obj({
  // realError vem antes de find/replace: a IA decide se é erro de verdade antes de propor a troca.
  fixes: { type: 'array', items: obj({ problem: str, realError: { type: 'boolean' }, find: str, replace: str }) },
  // Só quiz: a opção marcada em "correct" não é a resposta certa → índice certo (0-based).
  correctFixes: { type: 'array', items: obj({ problem: str, level: { type: 'string', enum: ['easy', 'medium', 'hard'] }, question: int, correct: int }) },
});

export const QUIZ_SCHEMA = obj({
  quiz: obj({
    easy:   { type: 'array', items: QUESTION },
    medium: { type: 'array', items: QUESTION },
    hard:   { type: 'array', items: QUESTION },
  }),
  infiniteTraining: obj({ concept: str, drill: str, challenge: str }),
});

// Assentos como OBJETO com as 6 posições obrigatórias: o schema não consegue
// exigir tamanho de array, e a IA às vezes mandava só os jogadores ativos.
// seatsToArray converte para o formato de lista que o cache e o player usam.
const SEAT  = obj({ stack: num, hero: { type: 'boolean' } });
const SEATS = obj(Object.fromEntries(POSITIONS.map(pos => [pos, SEAT])));

export function seatsToArray(table) {
  if (!table || Array.isArray(table.seats)) return table;
  const seats = POSITIONS.filter(pos => table.seats?.[pos]).map(pos => ({ pos, ...table.seats[pos] }));
  return { ...table, seats };
}

const STEP = obj({
  street:    { type: 'string', enum: ['preflop', 'flop', 'turn', 'river'] },
  board:     str,
  actor:     { anyOf: [{ type: 'string', enum: POSITIONS }, { type: 'null' }] },
  action:    { type: 'string', enum: ['post', 'fold', 'check', 'call', 'bet', 'raise', 'allin', 'deal', 'decision'] },
  amount:    num,
  pot:       num,
  narration: str,
});

export function simSchema({ withReplay = true } = {}) {
  // A ORDEM importa: a IA escreve na ordem do schema. Com o roteiro do replay
  // antes da história, a narrativa e as opções vinham vazias com frequência.
  // "valueReasoning" vira analysis.ev no servidor, precedido da conta exata.
  const story = {
    heroHand: str, position: str, villainPosition: str, board: str,
    situation: str, narrative: str, question: str,
    options: strArray,
    correct: int,
    analysis: obj({ explanation: str, valueReasoning: str, gto: str }),
    streets: { type: 'array', items: obj({ name: str, actions: strArray }) },
  };
  const replay = withReplay
    ? { table: obj({ seats: SEATS, ante: num }), replay: { type: 'array', items: STEP } }
    : {};
  return obj({ ...story, ...replay, pot: str, stack: str });
}

// analysis.valueReasoning (schema) → analysis.ev (formato do cache e do frontend).
export function normalizeAnalysis(sim) {
  const a = sim?.analysis;
  if (a && a.valueReasoning !== undefined) {
    a.ev = a.ev || a.valueReasoning;
    delete a.valueReasoning;
  }
  return sim;
}

export const FEYNMAN_SCHEMA = obj({
  score:         int,
  verdict:       { type: 'string', enum: ['ok', 'revisar'] },
  feedback:      str,
  misconception: { anyOf: [str, { type: 'null' }] },
});

// ── Validadores ────────────────────────────────────────────────────────────
const filled = (s) => typeof s === 'string' && s.trim().length > 0;

function validOptions(options, correct) {
  return Array.isArray(options) && options.length >= 2 && options.length <= 6
    && options.every(filled)
    && Number.isInteger(correct) && correct >= 0 && correct < options.length;
}

export function validQuestion(q) {
  return !!q && filled(q.question) && validOptions(q.options, q.correct) && filled(q.explanation);
}

export function validateTheory(t) {
  return !!t && filled(t.theory) && Array.isArray(t.keyPoints) && t.keyPoints.every(filled) && typeof t.tip === 'string';
}

// Descarta perguntas inválidas; nível que fica vazio invalida o quiz inteiro.
export function validateQuiz(data) {
  const quiz = {};
  for (const level of ['easy', 'medium', 'hard']) {
    const valid = (data?.quiz?.[level] || []).filter(validQuestion);
    if (!valid.length) return null;
    quiz[level] = valid;
  }
  const it = data.infiniteTraining || {};
  return { quiz, infiniteTraining: { concept: it.concept || '', drill: it.drill || '', challenge: it.challenge || '' } };
}

// true, ou o motivo da rejeição (vai para o log).
export function validateSim(sim) {
  if (!sim) return 'vazia';
  if (!filled(sim.narrative)) return 'narrative vazia';
  if (!filled(sim.heroHand)) return 'heroHand vazio';
  if (!Array.isArray(sim.options) || sim.options.length < 2 || sim.options.length > 6) return 'options fora de 2-6';
  if (!validOptions(sim.options, sim.correct)) return 'correct fora das opções';
  if (!filled(sim.analysis?.explanation)) return 'analysis.explanation vazia';
  return true;
}

export function validateFactReview(r) {
  return !!r && Array.isArray(r.fixes) && (r.correctFixes === undefined || Array.isArray(r.correctFixes))
    && r.fixes.every(f => f && typeof f.problem === 'string' && typeof f.realError === 'boolean' && typeof f.find === 'string' && typeof f.replace === 'string');
}

export function validateFeynman(f) {
  return !!f && Number.isInteger(f.score) && f.score >= 0 && f.score <= 10
    && ['ok', 'revisar'].includes(f.verdict) && filled(f.feedback);
}
