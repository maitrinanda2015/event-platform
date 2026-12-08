import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { app, organizationInput, publishEvent, register, request, signUp, startDatabase, stopDatabase } from './helpers.js';

before(startDatabase);
after(stopDatabase);

test('signup hashes the password, never returns it, and starts a session', async () => {
  const agent = request.agent(app);
  const input = organizationInput();
  const signup = await agent.post('/api/auth/signup').send(input).expect(201);
  assert.match(signup.headers['set-cookie'][0], /HttpOnly/);
  assert.ok(!JSON.stringify(signup.body).includes('password'));

  const { Organization } = await import('../src/models/Organization.js');
  const saved = await Organization.findOne({ email: input.email }).select('+passwordHash');
  assert.match(saved.passwordHash, /^\$2[aby]\$/);

  await agent.get('/api/auth/me').expect(200);
  await agent.post('/api/auth/logout').expect(204);
  await agent.get('/api/auth/me').expect(401);
});

test('signup reports each invalid field and rejects a used email', async () => {
  const response = await request(app).post('/api/auth/signup').send({ email: 'nope', password: 'short' }).expect(422);
  assert.deepEqual(Object.keys(response.body.fields).sort(), ['email', 'name', 'password', 'phone']);

  const input = organizationInput();
  await request(app).post('/api/auth/signup').send(input).expect(201);
  const duplicate = await request(app).post('/api/auth/signup').send({ ...input, email: input.email.toUpperCase() }).expect(422);
  assert.ok(duplicate.body.fields.email);
});

test('login rejects wrong passwords and query operators', async () => {
  const input = organizationInput();
  await request(app).post('/api/auth/signup').send(input).expect(201);
  await request(app).post('/api/auth/login').send({ email: input.email, password: 'wrong-password' }).expect(401);
  await request(app).post('/api/auth/login').send({ email: { $gt: '' }, password: { $gt: '' } }).expect(422);
  await request(app).post('/api/auth/login').send(input).expect(200);
});

test('an organization cannot reach another organization\'s event or registrations', async () => {
  const owner = await signUp();
  const stranger = await signUp();
  const event = await publishEvent(owner);
  await register(event, 'visitor@example.com').expect(201);
  const { body } = await owner.get(`/api/events/${event.id}/registrations`).expect(200);
  const registration = body.items[0];
  const base = `/api/events/${event.id}`;

  await stranger.get(base).expect(404);
  await stranger.put(`${base}/details`).send({ name: 'Hijacked' }).expect(404);
  await stranger.put(`${base}/landing-page`).send({}).expect(404);
  await stranger.put(`${base}/form`).send({}).expect(404);
  await stranger.put(`${base}/tickets`).send({}).expect(404);
  await stranger.post(`${base}/status`).send({ action: 'cancel' }).expect(404);
  await stranger.delete(base).expect(404);
  await stranger.get(`${base}/daily-registrations`).expect(404);
  await stranger.get(`${base}/registrations`).expect(404);
  await stranger.get(`${base}/registrations/export`).expect(404);
  await stranger.get(`${base}/registrations/${registration.id}`).expect(404);

  // Going through an event they do own must not work either.
  const ownEvent = await publishEvent(stranger);
  await stranger.get(`/api/events/${ownEvent.id}/registrations/${registration.id}`).expect(404);

  const list = await stranger.get('/api/events').expect(200);
  assert.deepEqual(list.body.events.map(({ id }) => id), [ownEvent.id]);
  await request(app).get(base).expect(401);
});

test('admin can deactivate organizations and take down events; organizations cannot use the admin API', async () => {
  const { Admin } = await import('../src/models/Admin.js');
  const { hashPassword } = await import('../src/utils/passwords.js');
  await Admin.create({ email: 'admin@example.com', passwordHash: await hashPassword('admin-password') });
  const admin = request.agent(app);
  await admin.post('/api/admin/login').send({ email: 'admin@example.com', password: 'admin-password' }).expect(200);

  const owner = await signUp();
  const event = await publishEvent(owner);
  await owner.get('/api/admin/organizations').expect(401);
  await admin.get('/api/events').expect(401);

  const publicUrl = `/api/public/events/${event.slug}`;
  await admin.patch(`/api/admin/events/${event.id}`).send({ takenDown: true, reason: 'Spam' }).expect(204);
  await request(app).get(publicUrl).expect(404);
  await owner.post(`/api/events/${event.id}/status`).send({ action: 'publish' }).expect(403);
  await admin.patch(`/api/admin/events/${event.id}`).send({ takenDown: false }).expect(204);
  await request(app).get(publicUrl).expect(200);

  const { id } = (await owner.get('/api/auth/me')).body.organization;
  await admin.patch(`/api/admin/organizations/${id}`).send({ isActive: false }).expect(204);
  await owner.get('/api/auth/me').expect(401);
  await request(app).get(publicUrl).expect(404);
});
