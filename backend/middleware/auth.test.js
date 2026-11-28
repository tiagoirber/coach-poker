import { describe, it, expect, vi, beforeEach } from 'vitest';

const mocks = vi.hoisted(() => ({ verify: vi.fn(), userGet: vi.fn(), setClaims: vi.fn() }));

vi.mock('../config/firebase.js', () => ({
  auth: { verifyIdToken: mocks.verify, setCustomUserClaims: mocks.setClaims },
  db: { collection: () => ({ doc: () => ({ get: mocks.userGet }) }) },
  default: {},
}));

const { verifyToken, requireActiveAccess } = await import('./auth.js');

function run(mw, req) {
  return new Promise((resolve) => {
    const res = { status: (code) => ({ json: (body) => resolve({ code, body }) }) };
    mw(req, res, () => resolve({ code: 'next', req }));
  });
}
const withToken = { headers: { authorization: 'Bearer tok' } };

beforeEach(() => {
  mocks.verify.mockReset();
  mocks.userGet.mockReset();
  mocks.setClaims.mockReset().mockResolvedValue(undefined);
});

describe('verifyToken', () => {
  it('pede checagem de revogação ao Firebase', async () => {
    mocks.verify.mockResolvedValue({ uid: 'u', role: 'user' });
    await run(verifyToken, { ...withToken });
    expect(mocks.verify).toHaveBeenCalledWith('tok', true);
  });

  it('token revogado → 401', async () => {
    mocks.verify.mockRejectedValue(Object.assign(new Error('revoked'), { code: 'auth/id-token-revoked' }));
    const out = await run(verifyToken, { ...withToken });
    expect(out.code).toBe(401);
  });

  it('migração de claims preserva o prazo de acesso', async () => {
    mocks.verify.mockResolvedValue({ uid: 'u', email: 'a@b.c' });
    mocks.userGet.mockResolvedValue({ exists: true, data: () => ({ role: 'user', accessExpiresAt: '2030-01-01T00:00:00.000Z' }) });
    await run(verifyToken, { ...withToken });
    expect(mocks.setClaims).toHaveBeenCalledWith('u', { role: 'user', accessExpiresAt: Date.parse('2030-01-01T00:00:00.000Z') });
  });

  it('sem perfil ainda, não grava claims (não apaga o prazo do auto-create)', async () => {
    mocks.verify.mockResolvedValue({ uid: 'u', email: 'a@b.c' });
    mocks.userGet.mockResolvedValue({ exists: false });
    await run(verifyToken, { ...withToken });
    expect(mocks.setClaims).not.toHaveBeenCalled();
  });
});

describe('requireActiveAccess', () => {
  it('bloqueia prazo vencido e deixa admin passar', async () => {
    expect((await run(requireActiveAccess, { user: { role: 'user', accessExpiresAt: 1 } })).code).toBe(403);
    expect((await run(requireActiveAccess, { user: { role: 'admin', accessExpiresAt: 1 } })).code).toBe('next');
  });
});
