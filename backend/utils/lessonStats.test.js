import { describe, it, expect, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ completed: [], stats: [] }));

vi.mock('../config/firebase.js', () => ({
  db: {
    collection: () => ({
      doc: () => ({
        collection: (name) => ({
          get: async () => ({ docs: name === 'completedLessons' ? mocks.completed : mocks.stats }),
        }),
      }),
    }),
  },
  auth: {},
  default: {},
}));

const { errorRate, summarizeStats, pickReviewDay } = await import('./lessonStats.js');

const doc = (id, data) => ({ id, data: () => data });

describe('lessonStats', () => {
  it('errorRate conta quiz, simulações e treino', () => {
    const s = { quiz: { easy: { correct: false }, hard: { correct: true } }, sim: { hard: { correct: false } }, practice: { total: 2, right: 1 } };
    expect(errorRate(s)).toBeCloseTo(3 / 5);
    expect(errorRate(undefined)).toBe(0);
  });

  it('summarizeStats resume em booleanos', () => {
    expect(summarizeStats({ sim: { hard: { correct: true, at: 'x' } }, feynman: { score: 6 } }))
      .toEqual({ quiz: {}, sim: { hard: true }, practice: { right: 0, total: 0 }, feynmanScore: 6 });
  });

  it('pickReviewDay: null sem lições concluídas', async () => {
    mocks.completed = [];
    expect(await pickReviewDay('u')).toBeNull();
  });

  it('pickReviewDay: dia com mais erros pesa mais', async () => {
    mocks.completed = [doc('day_1', { day: 1 }), doc('day_2', { day: 2 })];
    mocks.stats = [doc('day_2', { sim: { hard: { correct: false } } })];
    // peso: dia 1 = 1, dia 2 = 4 → r = 0.5 × 5 = 2.5 cai no dia 2
    expect(await pickReviewDay('u', () => 0.5)).toBe(2);
    expect(await pickReviewDay('u', () => 0.1)).toBe(1);
  });
});
