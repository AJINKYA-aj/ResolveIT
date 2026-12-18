const h = require('./helpers');

beforeAll(h.start); afterAll(h.stop); beforeEach(h.reset);

describe('auth', () => {
  const body = { name: 'Asha Rao', email: 'asha@example.com', password: 'Secret123' };

  it('registers a user and sets an HTTP-only cookie', async () => {
    const res = await h.agent().post('/api/auth/register').send(body);
    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('user');
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.headers['set-cookie'][0]).toMatch(/HttpOnly/i);
  });
  it('ignores a client-supplied role', async () => {
    const res = await h.agent().post('/api/auth/register').send({ ...body, role: 'admin' });
    expect(res.body.data.user.role).toBe('user');
  });
  it('rejects a duplicate email', async () => {
    await h.agent().post('/api/auth/register').send(body);
    const res = await h.agent().post('/api/auth/register').send(body);
    expect(res.status).toBe(409);
  });
  it('rejects a weak password', async () => {
    const res = await h.agent().post('/api/auth/register').send({ ...body, password: 'short' });
    expect(res.status).toBe(400);
  });
  it('rejects invalid login and accepts valid login', async () => {
    await h.agent().post('/api/auth/register').send(body);
    expect((await h.agent().post('/api/auth/login').send({ email: body.email, password: 'wrongpass1' })).status).toBe(401);
    expect((await h.agent().post('/api/auth/login').send({ email: body.email, password: body.password })).status).toBe(200);
  });
  it('rejects deactivated accounts', async () => {
    const u = await h.makeUser({ isActive: false });
    const res = await h.agent().post('/api/auth/login').send({ email: u.email, password: 'Passw0rd!' });
    expect(res.status).toBe(403);
  });
  it('blocks unauthenticated access and requests without the CSRF header', async () => {
    expect((await h.agent().get('/api/auth/me')).status).toBe(401);
    const res = await require('supertest')(h.app()).post('/api/auth/login').send(body);
    expect(res.status).toBe(403);
  });
  it('enforces role-based access', async () => {
    const user = await h.loginAs(await h.makeUser());
    expect((await user.get('/api/admin/dashboard')).status).toBe(403);
    const admin = await h.loginAs(await h.makeUser({ role: 'admin' }));
    expect((await admin.get('/api/admin/dashboard')).status).toBe(200);
  });
  it('logs out by clearing the cookie', async () => {
    const a = await h.loginAs(await h.makeUser());
    await a.post('/api/auth/logout');
    expect((await a.get('/api/auth/me')).status).toBe(401);
  });
});
