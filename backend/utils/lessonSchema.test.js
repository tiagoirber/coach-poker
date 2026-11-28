import { describe, it, expect } from 'vitest';
import { validQuestion, validateQuiz, validateSim, validateFeynman, simSchema, seatsToArray, QUIZ_SCHEMA } from './lessonSchema.js';
import { makeValidSim } from './replay.fixture.js';

const q = { question: 'q', options: ['A) a', 'B) b', 'C) c'], correct: 2, explanation: 'e' };

// Todo objeto do schema precisa de additionalProperties:false e required completo
// (exigência de structured outputs).
function everyObjectIsStrict(node) {
  if (!node || typeof node !== 'object') return true;
  if (node.type === 'object') {
    if (node.additionalProperties !== false) return false;
    if (JSON.stringify(node.required) !== JSON.stringify(Object.keys(node.properties))) return false;
  }
  return Object.values(node).every(everyObjectIsStrict);
}

describe('schemas', () => {
  it('todos os objetos são estritos', () => {
    expect(everyObjectIsStrict(QUIZ_SCHEMA)).toBe(true);
    expect(everyObjectIsStrict(simSchema())).toBe(true);
    expect(everyObjectIsStrict(simSchema({ withReplay: false }))).toBe(true);
  });

  it('simulação sem replay não pede table/replay', () => {
    expect(simSchema({ withReplay: false }).properties.replay).toBeUndefined();
  });
});

describe('validadores', () => {
  it('pergunta: correct precisa estar dentro das opções', () => {
    expect(validQuestion(q)).toBe(true);
    expect(validQuestion({ ...q, correct: 3 })).toBe(false);
    expect(validQuestion({ ...q, correct: 1.5 })).toBe(false);
    expect(validQuestion({ ...q, options: ['só uma'] })).toBe(false);
    expect(validQuestion({ ...q, explanation: '  ' })).toBe(false);
  });

  it('quiz descarta perguntas inválidas e cai se um nível ficar vazio', () => {
    const ok = validateQuiz({ quiz: { easy: [q, { ...q, correct: 9 }], medium: [q], hard: [q] }, infiniteTraining: {} });
    expect(ok.quiz.easy).toHaveLength(1);
    expect(validateQuiz({ quiz: { easy: [{ ...q, correct: 9 }], medium: [q], hard: [q] } })).toBeNull();
  });

  it('simulação exige narrativa, opções coerentes e análise', () => {
    expect(validateSim(makeValidSim())).toBe(true);
    expect(validateSim({ ...makeValidSim(), correct: 3 })).toBe('correct fora das opções');
    expect(validateSim({ ...makeValidSim(), analysis: undefined })).toBe('analysis.explanation vazia');
  });

  it('Feynman: score inteiro de 0 a 10 e veredito conhecido', () => {
    expect(validateFeynman({ score: 7, verdict: 'ok', feedback: 'bom' })).toBe(true);
    expect(validateFeynman({ score: 11, verdict: 'ok', feedback: 'bom' })).toBe(false);
    expect(validateFeynman({ score: 7, verdict: 'talvez', feedback: 'bom' })).toBe(false);
  });
});

describe('seatsToArray', () => {
  it('converte o objeto de posições em lista na ordem da mesa', () => {
    const t = seatsToArray({ ante: 1, seats: { BB: { stack: 40, hero: false }, UTG: { stack: 30, hero: true } } });
    expect(t).toEqual({ ante: 1, seats: [{ pos: 'UTG', stack: 30, hero: true }, { pos: 'BB', stack: 40, hero: false }] });
  });

  it('mantém lista já convertida (cache antigo)', () => {
    const t = { seats: [{ pos: 'BTN', stack: 1 }] };
    expect(seatsToArray(t)).toBe(t);
  });

  it('o schema exige as 6 posições', () => {
    expect(simSchema().properties.table.properties.seats.required).toEqual(['UTG', 'HJ', 'CO', 'BTN', 'SB', 'BB']);
  });
});
