import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

vi.mock('../middleware/auth.js', () => ({
  verifyToken: (req, _res, next) => { req.user = { uid: 'u1', role: 'user' }; next(); },
  requireAdmin:        (_req, _res, next) => next(),
  requireActiveAccess: (_req, _res, next) => next(),
}));

const mocks = vi.hoisted(() => ({ cards: [], cardGet: vi.fn(), cardSet: vi.fn(), batchSet: vi.fn(), commit: vi.fn() }));

vi.mock('../config/firebase.js', () => {
  const cardsColl = () => ({
    doc: () => ({ get: mocks.cardGet, set: mocks.cardSet }),
    limit: () => ({ get: async () => ({ docs: mocks.cards.map(c => ({ id: c.id, data: () => c })) }) }),
    select: () => ({ get: async () => ({ docs: mocks.cards.map(c => ({ id: c.id })) }) }),
    get: async () => ({ docs: [] }),
  });
  return {
    db: {
      collection: () => ({ doc: () => ({ collection: cardsColl, get: vi.fn(), set: vi.fn() }) }),
      batch: () => ({ set: mocks.batchSet, commit: mocks.commit }),
    },
    auth: {},
    default: {},
  };
});

const { default: app } = await import('../app.js');
const { scheduleCard } = await import('./flashcards.js');

const DAY = 86_400_000;

beforeEach(() => {
  mocks.cards = [];
  mocks.cardGet.mockReset();
  mocks.cardSet.mockReset().mockResolvedValue(undefined);
  mocks.batchSet.mockReset();
  mocks.commit.mockReset().mockResolvedValue(undefined);
});

describe('scheduleCard', () => {
  it('good num card novo → 1 dia; repetido multiplica pelo ease', () => {
    const now = 1_000;
    const first = scheduleCard({ interval: 0, easeFactor: 2.5 }, 'good', now);
    expect(first.interval).toBe(1);
    expect(first.due).toBe(now + DAY);
    expect(scheduleCard(first, 'good', now).interval).toBe(3);
  });

  it('again volta para learning em 1 minuto', () => {
    const c = scheduleCard({ interval: 10, easeFactor: 2.5, status: 'learning' }, 'again', 0);
    expect(c).toMatchObject({ interval: 0, due: 60_000, status: 'learning' });
  });

  it('intervalo de 21+ dias vira mastered', () => {
    expect(scheduleCard({ interval: 10, easeFactor: 2.5 }, 'easy', 0).status).toBe('mastered');
  });
});

describe('rotas de flashcards', () => {
  it('GET devolve só os vencidos, com contagens', async () => {
    mocks.cards = [
      { id: '1_0', due: 0, status: 'new' },
      { id: '1_1', due: Date.now() + DAY, status: 'learning' },
    ];
    const res = await request(app).get('/api/flashcards');
    expect(res.body.cards.map(c => c.id)).toEqual(['1_0']);
    expect(res.body.stats).toEqual({ total: 2, new: 1, learning: 1, mastered: 0 });
  });

  it('GET ?all=1 devolve todos (sessão extra não mexe na agenda)', async () => {
    mocks.cards = [{ id: '1_0', due: Date.now() + DAY }, { id: '1_1', due: 0 }];
    const res = await request(app).get('/api/flashcards?all=1');
    expect(res.body.cards).toHaveLength(2);
  });

  it('review valida rating e id', async () => {
    expect((await request(app).post('/api/flashcards/1_0/review').send({ rating: 'meh' })).status).toBe(400);
    expect((await request(app).post('/api/flashcards/../x/review').send({ rating: 'good' })).status).toBe(404);
  });

  it('review aplica a agenda e grava', async () => {
    mocks.cardGet.mockResolvedValue({ exists: true, data: () => ({ interval: 0, easeFactor: 2.5, status: 'new', due: 0 }) });
    const res = await request(app).post('/api/flashcards/1_0/review').send({ rating: 'good' });
    expect(res.status).toBe(200);
    expect(mocks.cardSet).toHaveBeenCalledWith(expect.objectContaining({ interval: 1, status: 'learning' }), { merge: true });
  });

  it('import ignora ids inválidos e já existentes', async () => {
    mocks.cards = [{ id: '1_0' }];
    const res = await request(app).post('/api/flashcards/import').send({ cards: [
      { id: '1_0', question: 'dup' },
      { id: 'abc', question: 'inválido' },
      { id: '2_1', question: 'nova', answer: 'r', due: 5, status: 'learning', interval: 2 },
    ] });
    expect(res.body.imported).toBe(1);
    expect(mocks.batchSet).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ day: 2, question: 'nova', status: 'learning' }));
  });
});
