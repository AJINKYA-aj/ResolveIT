const h = require('./helpers');
const Complaint = require('../src/models/Complaint');
const History = require('../src/models/ComplaintHistory');
const Notification = require('../src/models/Notification');

beforeAll(h.start); afterAll(h.stop); beforeEach(h.reset);

async function setup() {
  const user = await h.makeUser(); const other = await h.makeUser(); const adminU = await h.makeUser({ role: 'admin' });
  const cat = await h.makeCategory();
  return { user, other, adminU, cat, ua: await h.loginAs(user), oa: await h.loginAs(other), aa: await h.loginAs(adminU) };
}
const valid = (cat) => ({ title: 'Broken water pump', description: 'The pump on floor 2 has stopped working.', category: String(cat._id), priority: 'High' });

describe('complaints', () => {
  it('creates a complaint with history and notifications', async () => {
    const { ua, cat, user, adminU } = await setup();
    const res = await ua.post('/api/complaints').send(valid(cat));
    expect(res.status).toBe(201);
    expect(res.body.data.complaint.complaintId).toMatch(/^RIT-\d{8}-[A-Z0-9]{5}$/);
    expect(await History.countDocuments({ action: 'created' })).toBe(1);
    expect(await Notification.countDocuments({ recipient: user._id })).toBe(1);
    expect(await Notification.countDocuments({ recipient: adminU._id })).toBe(1);
  });
  it('rejects missing fields and invalid categories', async () => {
    const { ua, cat } = await setup();
    expect((await ua.post('/api/complaints').send({ title: 'x' })).status).toBe(400);
    expect((await ua.post('/api/complaints').send({ ...valid(cat), category: '64b000000000000000000000' })).status).toBe(400);
  });
  it('rejects inactive categories', async () => {
    const { ua } = await setup();
    const inactive = await h.makeCategory({ isActive: false });
    expect((await ua.post('/api/complaints').send(valid(inactive))).status).toBe(400);
  });
  it("hides other users' complaints (404) but lets admins see them", async () => {
    const { ua, oa, aa, cat } = await setup();
    const id = (await ua.post('/api/complaints').send(valid(cat))).body.data.complaint._id;
    expect((await oa.get(`/api/complaints/${id}`)).status).toBe(404);
    expect((await aa.get(`/api/complaints/${id}`)).status).toBe(200);
    expect((await oa.get('/api/complaints/my')).body.data.items).toHaveLength(0);
  });
  it('does not let a user change status or priority', async () => {
    const { ua, cat } = await setup();
    const id = (await ua.post('/api/complaints').send(valid(cat))).body.data.complaint._id;
    expect((await ua.patch(`/api/admin/complaints/${id}/status`).send({ status: 'Resolved' })).status).toBe(403);
    await ua.patch(`/api/complaints/${id}`).send({ status: 'Resolved', title: 'Updated title ok' });
    expect((await Complaint.findById(id)).status).toBe('Submitted');
  });
  it('walks the valid workflow, records history and rejects invalid transitions', async () => {
    const { ua, aa, adminU, cat, user } = await setup();
    const id = (await ua.post('/api/complaints').send(valid(cat))).body.data.complaint._id;
    const st = (status) => aa.patch(`/api/admin/complaints/${id}/status`).send({ status });
    expect((await st('Resolved')).status).toBe(400);            // skipping steps
    expect((await st('Under Review')).status).toBe(200);
    expect((await st('Assigned')).status).toBe(400);            // nobody assigned yet
    expect((await aa.patch(`/api/admin/complaints/${id}/assign`).send({ assignedTo: String(adminU._id) })).status).toBe(200);
    expect((await Complaint.findById(id)).status).toBe('Assigned'); // auto-advanced
    expect((await st('Assigned')).status).toBe(400);            // duplicate
    expect((await st('In Progress')).status).toBe(200);
    expect((await st('Resolved')).status).toBe(200);
    expect((await Complaint.findById(id)).resolvedAt).toBeTruthy();
    const changes = await History.find({ complaint: id, action: 'status_changed' }).sort('createdAt');
    expect(changes.map((c) => c.newValue)).toEqual(['Under Review', 'Assigned', 'In Progress', 'Resolved']);
    expect(changes[0].previousValue).toBe('Submitted');
    expect(await Notification.countDocuments({ recipient: user._id, title: 'Complaint resolved' })).toBe(1);
  });
  it('reopens with a recorded reason and previous status', async () => {
    const { ua, aa, adminU, cat } = await setup();
    const id = (await ua.post('/api/complaints').send(valid(cat))).body.data.complaint._id;
    expect((await ua.post(`/api/complaints/${id}/reopen`).send({ reason: 'Still broken' })).status).toBe(400); // not resolved yet
    await Complaint.updateOne({ _id: id }, { status: 'Resolved', resolvedAt: new Date() });
    expect((await ua.post(`/api/complaints/${id}/reopen`).send({ reason: '' })).status).toBe(400);
    expect((await ua.post(`/api/complaints/${id}/reopen`).send({ reason: 'Problem came back' })).status).toBe(200);
    const entry = await History.findOne({ complaint: id, action: 'reopened' });
    expect(entry).toMatchObject({ previousValue: 'Resolved', newValue: 'Under Review', remarks: 'Problem came back' });
    expect((await Complaint.findById(id)).resolvedAt).toBeUndefined();
    expect(await Notification.countDocuments({ recipient: adminU._id, title: 'Complaint reopened' })).toBe(1);
  });
  it('keeps internal comments hidden from users', async () => {
    const { ua, aa, cat } = await setup();
    const id = (await ua.post('/api/complaints').send(valid(cat))).body.data.complaint._id;
    await aa.post(`/api/complaints/${id}/comments`).send({ message: 'Staff-only note', visibility: 'internal' });
    await aa.post(`/api/complaints/${id}/comments`).send({ message: 'We are on it', visibility: 'public' });
    await ua.post(`/api/complaints/${id}/comments`).send({ message: 'Thanks', visibility: 'internal' }); // forced public
    const user = (await ua.get(`/api/complaints/${id}`)).body.data;
    expect(user.comments.map((c) => c.message)).toEqual(['We are on it', 'Thanks']);
    expect(JSON.stringify(user.history)).not.toMatch(/Staff-only/);
    expect((await aa.get(`/api/complaints/${id}`)).body.data.comments).toHaveLength(3);
  });
  it('rejects invalid ids with 400', async () => {
    const { aa } = await setup();
    expect((await aa.patch('/api/admin/complaints/not-an-id/status').send({ status: 'Under Review' })).status).toBe(404);
    expect((await aa.get('/api/admin/users/not-an-id')).status).toBe(400);
  });
});
