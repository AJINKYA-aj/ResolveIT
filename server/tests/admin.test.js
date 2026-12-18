const h = require('./helpers');
const Complaint = require('../src/models/Complaint');
const User = require('../src/models/User');

beforeAll(h.start); afterAll(h.stop); beforeEach(h.reset);

describe('admin', () => {
  async function seed() {
    const adminU = await h.makeUser({ role: 'admin' }); const user = await h.makeUser({ name: 'Ravi Kumar' });
    const c1 = await h.makeCategory({ name: 'Water' }); const c2 = await h.makeCategory({ name: 'Power' });
    const mk = (n, category, priority, status, extra = {}) => Complaint.create({ complaintId: `RIT-T-${n}`, title: `Complaint ${n}`, description: 'Some description here', category: category._id, priority, status, submittedBy: user._id, ...extra });
    await mk(1, c1, 'Critical', 'Submitted');
    await mk(2, c1, 'Low', 'In Progress');
    const created = new Date(Date.now() - 10 * 36e5);
    await mk(3, c2, 'High', 'Resolved', { createdAt: created, resolvedAt: new Date(created.getTime() + 4 * 36e5) });
    return { adminU, user, aa: await h.loginAs(adminU), ua: await h.loginAs(user), c1, c2 };
  }
  it('computes dashboard statistics from real data', async () => {
    const { aa } = await seed();
    const d = (await aa.get('/api/admin/dashboard')).body.data;
    expect(d.totals).toMatchObject({ total: 3, pending: 1, inProgress: 1, resolved: 1, critical: 1, avgResolutionHours: 4 });
    expect(d.byCategory.find((c) => c.name === 'Water').count).toBe(2);
    expect(d.trends).toHaveLength(12);
  });
  it('filters, searches and paginates', async () => {
    const { aa, c1 } = await seed();
    const get = async (q) => (await aa.get(`/api/admin/complaints?${q}`)).body.data;
    expect((await get(`category=${c1._id}`)).items).toHaveLength(2);
    expect((await get('priority=Critical')).items).toHaveLength(1);
    expect((await get('statusGroup=resolved')).items).toHaveLength(1);
    expect((await get('search=Ravi')).items).toHaveLength(3); // matches submitter name
    expect((await get('limit=2&page=2')).items).toHaveLength(1);
  });
  it('ignores NoSQL operator injection in query strings', async () => {
    const { aa } = await seed();
    const res = await aa.get('/api/admin/complaints?status[$ne]=x&search[$regex]=.*');
    expect(res.status).toBe(200);
    expect(res.body.data.items).toHaveLength(3);
  });
  it('assigns only to active admins', async () => {
    const { aa, ua, user, adminU } = await seed();
    const c = await Complaint.findOne({ complaintId: 'RIT-T-1' });
    expect((await aa.patch(`/api/admin/complaints/${c._id}/assign`).send({ assignedTo: String(user._id) })).status).toBe(400);
    expect((await aa.patch(`/api/admin/complaints/${c._id}/assign`).send({ assignedTo: String(adminU._id) })).status).toBe(200);
    expect((await ua.patch(`/api/admin/complaints/${c._id}/assign`).send({ assignedTo: String(adminU._id) })).status).toBe(403);
  });
  it('protects user management', async () => {
    const { aa, ua, adminU, user } = await seed();
    expect((await ua.get('/api/admin/users')).status).toBe(403);
    expect((await aa.patch(`/api/admin/users/${adminU._id}/status`).send({ isActive: false })).status).toBe(400); // self
    expect((await aa.patch(`/api/admin/users/${user._id}/status`).send({ isActive: false })).status).toBe(200);
    expect((await User.findById(user._id)).isActive).toBe(false);
    const second = await h.makeUser({ role: 'admin' });
    await User.updateOne({ _id: adminU._id }, { isActive: false });
    // adminU's session is now invalid; log in as the second admin, who is the last active admin
    const a2 = await h.loginAs(second);
    expect((await a2.patch(`/api/admin/users/${second._id}/role`).send({ role: 'user' })).status).toBe(400);
  });
  it('exports CSV and neutralises formula injection', async () => {
    const { aa, c1, user } = await seed();
    await Complaint.create({ complaintId: 'RIT-T-9', title: '=HYPERLINK("x")', description: 'Some description here', category: c1._id, submittedBy: user._id });
    const res = await aa.get('/api/admin/reports/export');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.text).toMatch(/"'=HYPERLINK/);
  });
  it('blocks deleting-by-reference: categories can be deactivated, not removed', async () => {
    const { aa, c1 } = await seed();
    expect((await aa.delete(`/api/admin/categories/${c1._id}`)).status).toBe(404);
    expect((await aa.patch(`/api/admin/categories/${c1._id}/status`).send({ isActive: false })).status).toBe(200);
    expect((await aa.post('/api/admin/categories').send({ name: 'water' })).status).toBe(409); // case-insensitive duplicate
  });
});
