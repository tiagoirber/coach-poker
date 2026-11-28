import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

vi.mock('../middleware/auth.js', () => ({
  verifyToken: (req, _res, next) => {
    req.user = { uid: 'test-uid', email: 'test@test.com', role: 'user', name: 'Test' };
    next();
  },
  requireAdmin:        (_req, _res, next) => next(),
  requireActiveAccess: (_req, _res, next) => next(),
}));

// Mocks controláveis por teste
const mocks = vi.hoisted(() => ({
  runTransaction: vi.fn(),
  dayDocGet:      vi.fn(),
  subSet:         vi.fn(),
  userGet:        vi.fn(),
}));

vi.mock('../config/firebase.js', () => ({
  db: {
    collection: () => ({
      doc: () => ({
        get: mocks.userGet,
        set: vi.fn().mockResolvedValue(undefined),
        update: vi.fn().mockResolvedValue(undefined),
        collection: () => ({
          doc: () => ({
            get: mocks.dayDocGet,
            set: mocks.subSet,
          }),
          orderBy: () => ({ get: vi.fn().mockResolvedValue({ docs: [] }) }),
          count: () => ({ get: vi.fn().mockResolvedValue({ data: () => ({ count: 0 }) }) }),
        }),
      }),
      orderBy: () => ({ limit: () => ({ get: vi.fn().mockResolvedValue({ docs: [] }) }) }),
    }),
    runTransaction: mocks.runTransaction,
  },
  auth: {
    verifyIdToken: vi.fn(),
    setCustomUserClaims: vi.fn().mockResolvedValue(undefined),
    getUser: vi.fn().mockResolvedValue({ displayName: 'Test' }),
  },
  default: {},
}));

const { default: app } = await import('../app.js');

// Simula a transação: 1ª tx.get = lessonRef (já concluída?), 2ª = userRef,
// 3ª = lessonStats (a simulação difícil precisa estar respondida).
const DONE_STATS = { sim: { hard: { correct: true } }, quiz: { easy: { correct: false } } };
function mockTransaction({ alreadyDone = false, user = {}, stats = DONE_STATS } = {}) {
  const tx = {
    get: vi.fn()
      .mockResolvedValueOnce({ exists: alreadyDone, data: () => ({ completedAt: '2026-01-01T00:00:00.000Z' }) })
      .mockResolvedValueOnce({ exists: true, data: () => user })
      .mockResolvedValueOnce({ exists: !!stats, data: () => stats }),
    set:    vi.fn(),
    update: vi.fn(),
  };
  mocks.runTransaction.mockImplementation(async (fn) => fn(tx));
  return tx;
}

const HOUR = 60 * 60 * 1000;
const iso  = (msAgo) => new Date(Date.now() - msAgo).toISOString();

beforeEach(() => {
  mocks.runTransaction.mockReset();
  mocks.dayDocGet.mockReset().mockResolvedValue({ exists: false });
  mocks.subSet.mockReset().mockResolvedValue(undefined);
  mocks.userGet.mockReset().mockResolvedValue({ exists: false, data: () => ({}) });
});

describe('POST /api/progress/complete — validação', () => {
  it('rejeita body vazio (campos obrigatórios ausentes)', async () => {
    const res = await request(app).post('/api/progress/complete').send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('rejeita day fora do range 1-91 (day = 0)', async () => {
    const res = await request(app).post('/api/progress/complete')
      .send({ day: 0, category: 'MATH', title: 'Teste' });
    expect(res.status).toBe(400);
  });

  it('rejeita day fora do range 1-91 (day = 92)', async () => {
    const res = await request(app).post('/api/progress/complete')
      .send({ day: 92, category: 'MATH', title: 'Teste' });
    expect(res.status).toBe(400);
  });

  it.each([[1.5], ['3'], [null]])('rejeita day não-inteiro (%s) — antes dava XP infinito', async (day) => {
    const res = await request(app).post('/api/progress/complete').send({ day });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/progress/complete — transação e XP', () => {
  it('credita o XP da categoria do CURRÍCULO (ignora a do cliente) e grava o resumo', async () => {
    const tx = mockTransaction({ user: { totalXP: 100, streak: 0, currentDay: 1 } });
    const res = await request(app).post('/api/progress/complete')
      .send({ day: 5, category: 'MATH', title: 'Forjado' });
    expect(res.status).toBe(200);
    expect(res.body.xpGained).toBe(25); // dia 5 = POSTFLOP
    expect(res.body.newTotalXP).toBe(125);
    expect(tx.set).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      category: 'POSTFLOP',
      title:    'Fundamentos da C-Bet',
      results:  expect.objectContaining({ sim: { hard: true }, quiz: { easy: false } }),
    }));
    expect(tx.update).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ totalXP: 125, currentDay: 6 }));
  });

  it('409 se a simulação difícil não foi respondida', async () => {
    const tx = mockTransaction({ stats: null });
    const res = await request(app).post('/api/progress/complete').send({ day: 1 });
    expect(res.status).toBe(409);
    expect(res.body.stepsIncomplete).toBe(true);
    expect(tx.set).not.toHaveBeenCalled();
  });

  it('retorna 409 se a lição já foi concluída', async () => {
    mockTransaction({ alreadyDone: true });
    const res = await request(app).post('/api/progress/complete')
      .send({ day: 1 });
    expect(res.status).toBe(409);
    expect(res.body.completedAt).toBeDefined();
  });
});

describe('POST /api/progress/complete — streak', () => {
  const complete = () => request(app).post('/api/progress/complete')
    .send({ day: 5 });

  it('primeira conclusão de um perfil recém-criado → streak 1', async () => {
    mockTransaction({ user: { streak: 0, lastLoginAt: iso(0) } });
    const res = await complete();
    expect(res.body.newStreak).toBe(1);
  });

  it('segunda lição no mesmo dia mantém o streak (não reseta)', async () => {
    mockTransaction({ user: { streak: 3, lastLoginAt: iso(2 * HOUR) } });
    const res = await complete();
    expect(res.body.newStreak).toBe(3);
  });

  it('conclusão no dia seguinte incrementa', async () => {
    mockTransaction({ user: { streak: 3, lastLoginAt: iso(24 * HOUR) } });
    const res = await complete();
    expect(res.body.newStreak).toBe(4);
  });

  it('dois ou mais dias sem concluir reseta para 1', async () => {
    mockTransaction({ user: { streak: 7, lastLoginAt: iso(72 * HOUR) } });
    const res = await complete();
    expect(res.body.newStreak).toBe(1);
  });

  it('sem lastLoginAt → streak 1', async () => {
    mockTransaction({ user: { streak: 9 } });
    const res = await complete();
    expect(res.body.newStreak).toBe(1);
  });
});

describe('GET /api/progress/history?day=', () => {
  it('retorna só o dia pedido quando existe', async () => {
    mocks.dayDocGet.mockResolvedValue({ exists: true, data: () => ({ day: 3, category: 'MATH' }) });
    const res = await request(app).get('/api/progress/history?day=3');
    expect(res.status).toBe(200);
    expect(res.body.lessons).toEqual([{ day: 3, category: 'MATH' }]);
    expect(res.body.total).toBe(1);
  });

  it('retorna lista vazia quando o dia não foi concluído', async () => {
    mocks.dayDocGet.mockResolvedValue({ exists: false });
    const res = await request(app).get('/api/progress/history?day=3');
    expect(res.status).toBe(200);
    expect(res.body.lessons).toEqual([]);
  });

  it('rejeita day inválido', async () => {
    const res = await request(app).get('/api/progress/history?day=abc');
    expect(res.status).toBe(400);
  });
});

describe('POST /api/progress/attempt', () => {
  it.each([
    [{ day: 1, kind: 'x', level: 'easy', correct: true }],
    [{ day: 1, kind: 'quiz', level: 'insano', correct: true }],
    [{ day: 1, kind: 'quiz', level: 'easy', correct: 'sim' }],
    [{ day: 1.5, kind: 'sim', level: 'hard', correct: true }],
  ])('rejeita body inválido %j', async (body) => {
    const res = await request(app).post('/api/progress/attempt').send(body);
    expect(res.status).toBe(400);
  });

  it('grava a primeira resposta do nível', async () => {
    const res = await request(app).post('/api/progress/attempt').send({ day: 1, kind: 'sim', level: 'hard', correct: false });
    expect(res.status).toBe(200);
    expect(mocks.subSet).toHaveBeenCalledWith(
      expect.objectContaining({ sim: { hard: expect.objectContaining({ correct: false }) } }), { merge: true });
  });

  it('não sobrescreve a primeira resposta (refazer o quiz não apaga o erro)', async () => {
    mocks.dayDocGet.mockResolvedValue({ exists: true, data: () => ({ quiz: { easy: { correct: false } } }) });
    await request(app).post('/api/progress/attempt').send({ day: 1, kind: 'quiz', level: 'easy', correct: true });
    expect(mocks.subSet).not.toHaveBeenCalledWith(expect.objectContaining({ quiz: expect.anything() }), { merge: true });
  });

  it('quiz com card cria flashcard com tema do currículo', async () => {
    await request(app).post('/api/progress/attempt').send({
      day: 1, kind: 'quiz', level: 'medium', correct: false,
      card: { question: 'Q?', answer: 'R', explanation: 'E', day: 99 },
    });
    expect(mocks.subSet).toHaveBeenCalledWith(expect.objectContaining({
      day: 1, topic: 'Pot Odds & Equity', question: 'Q?', status: 'new',
    }));
  });
});

describe('GET /api/progress/me — streak', () => {
  const me = (data) => {
    mocks.userGet.mockResolvedValue({ exists: true, data: () => data });
    return request(app).get('/api/progress/me');
  };

  it('mantém o streak se concluiu ontem', async () => {
    const res = await me({ streak: 4, lastLoginAt: iso(24 * HOUR) });
    expect(res.body.progress.streak).toBe(4);
  });

  it('mostra 0 se a última conclusão foi há 3 dias', async () => {
    const res = await me({ streak: 4, lastLoginAt: iso(72 * HOUR) });
    expect(res.body.progress.streak).toBe(0);
  });
});
