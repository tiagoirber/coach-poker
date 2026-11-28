import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

vi.mock('../middleware/auth.js', () => ({
  verifyToken: (req, _res, next) => {
    req.user = { uid: 'admin-uid', email: 'admin@test.com', role: 'admin', name: 'Admin' };
    next();
  },
  requireAdmin:        (_req, _res, next) => next(),
  requireActiveAccess: (_req, _res, next) => next(),
}));

const mocks = vi.hoisted(() => ({
  lessonsGet:  vi.fn(),
  batchUpdate: vi.fn(),
  batchCommit: vi.fn(),
  userUpdate:  vi.fn(),
  userGet:     vi.fn(),
  userSet:     vi.fn(),
  setClaims:   vi.fn(),
  revoke:      vi.fn(),
  recursiveDelete: vi.fn(),
}));

vi.mock('../config/firebase.js', () => ({
  db: {
    collection: () => ({
      get: mocks.lessonsGet,
      doc: () => ({
        get: mocks.userGet,
        set: mocks.userSet,
        update: mocks.userUpdate,
      }),
    }),
    batch: () => ({ update: mocks.batchUpdate, commit: mocks.batchCommit }),
    recursiveDelete: mocks.recursiveDelete,
  },
  auth: {
    verifyIdToken: vi.fn(),
    setCustomUserClaims: mocks.setClaims,
    getUser: vi.fn().mockResolvedValue({ displayName: 'Maria Silva' }),
    revokeRefreshTokens: mocks.revoke,
    deleteUser: vi.fn().mockResolvedValue(undefined),
    updateUser: vi.fn().mockResolvedValue(undefined),
  },
  default: {},
}));

const { default: app } = await import('../app.js');

beforeEach(() => {
  mocks.lessonsGet.mockReset();
  mocks.batchUpdate.mockReset();
  mocks.batchCommit.mockReset().mockResolvedValue(undefined);
  mocks.userUpdate.mockReset().mockResolvedValue(undefined);
  mocks.userGet.mockReset().mockResolvedValue({ exists: true, data: () => ({ name: 'X', email: 'x@x.com', role: 'user' }) });
  mocks.userSet.mockReset().mockResolvedValue(undefined);
  mocks.setClaims.mockReset().mockResolvedValue(undefined);
  mocks.revoke.mockReset().mockResolvedValue(undefined);
  mocks.recursiveDelete.mockReset().mockResolvedValue(undefined);
});

describe('DELETE /api/users/lessons/cache', () => {
  it('limpa só os docs que existem (batch.update em doc inexistente abortaria tudo)', async () => {
    const refs = [{ id: 'day_1' }, { id: 'day_7' }];
    mocks.lessonsGet.mockResolvedValue({ docs: refs.map(ref => ({ ref })) });

    const res = await request(app).delete('/api/users/lessons/cache');
    expect(res.status).toBe(200);
    expect(res.body.cleared).toBe(2);
    expect(mocks.batchUpdate).toHaveBeenCalledTimes(2);
    expect(mocks.batchUpdate.mock.calls[0][0]).toEqual({ id: 'day_1' });
    expect(mocks.batchCommit).toHaveBeenCalledTimes(1);
  });

  it('não comita batch vazio quando não há lições em cache', async () => {
    mocks.lessonsGet.mockResolvedValue({ docs: [] });
    const res = await request(app).delete('/api/users/lessons/cache');
    expect(res.status).toBe(200);
    expect(res.body.cleared).toBe(0);
    expect(mocks.batchCommit).not.toHaveBeenCalled();
  });
});

describe('PUT /api/users/me — validação', () => {
  it('rejeita name não-string sem estourar 500', async () => {
    const res = await request(app).put('/api/users/me').send({ name: 123 });
    expect(res.status).toBe(400);
  });

  it('rejeita avatarUrl com esquema javascript:', async () => {
    const res = await request(app).put('/api/users/me').send({ avatarUrl: 'javascript:alert(1)' });
    expect(res.status).toBe(400);
  });

  it('aceita avatarUrl https', async () => {
    const res = await request(app).put('/api/users/me').send({ avatarUrl: 'https://example.com/a.png' });
    expect(res.status).toBe(200);
    expect(mocks.userUpdate).toHaveBeenCalledWith(expect.objectContaining({ avatarUrl: 'https://example.com/a.png' }));
  });
});

describe('GET /api/users/me — auto-create', () => {
  it('conta nova nasce com prazo de 7 dias, no doc e no claim', async () => {
    mocks.userGet.mockResolvedValue({ exists: false });
    const res = await request(app).get('/api/users/me');
    expect(res.status).toBe(200);
    const doc = mocks.userSet.mock.calls[0][0];
    expect(doc.name).toBe('Maria Silva');
    const days = (Date.parse(doc.accessExpiresAt) - Date.now()) / 86_400_000;
    expect(days).toBeGreaterThan(6.9);
    expect(days).toBeLessThan(7.1);
    expect(mocks.setClaims).toHaveBeenCalledWith('admin-uid', { role: 'user', accessExpiresAt: Date.parse(doc.accessExpiresAt) });
  });

  it('a rota /register não existe mais', async () => {
    const res = await request(app).post('/api/users/register').send({ name: 'x' });
    expect(res.status).toBe(404);
  });
});

describe('ações do admin revogam a sessão do usuário', () => {
  it('bloquear revoga os tokens', async () => {
    const res = await request(app).patch('/api/users/u2/status').send({ disabled: true });
    expect(res.status).toBe(200);
    expect(mocks.revoke).toHaveBeenCalledWith('u2');
  });

  it('desbloquear não revoga', async () => {
    await request(app).patch('/api/users/u2/status').send({ disabled: false });
    expect(mocks.revoke).not.toHaveBeenCalled();
  });

  it('trocar role e prazo revogam os tokens', async () => {
    await request(app).patch('/api/users/u2/role').send({ role: 'user' });
    await request(app).patch('/api/users/u2/access').send({ accessExpiresAt: '2027-01-01T00:00:00.000Z' });
    expect(mocks.revoke).toHaveBeenCalledTimes(2);
  });

  it('remover usuário apaga o doc com as subcoleções', async () => {
    const res = await request(app).delete('/api/users/u2');
    expect(res.status).toBe(200);
    expect(mocks.recursiveDelete).toHaveBeenCalledTimes(1);
  });
});
