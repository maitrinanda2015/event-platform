import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { app, eventInput, publishEvent, register, request, signUp, startDatabase, stopDatabase, ticketInput } from './helpers.js';

let agent;
before(async () => {
  await startDatabase();
  agent = await signUp();
});
after(stopDatabase);

const createEvent = async (overrides) => (await agent.post('/api/events').send(eventInput(overrides)).expect(201)).body.event;

test('slugs are readable and unique, and freeze once the event is published', async () => {
  const first = await createEvent({ name: 'Café Night 2027!' });
  const second = await createEvent({ name: 'Cafe Night 2027' });
  assert.equal(first.slug, 'cafe-night-2027');
  assert.equal(second.slug, 'cafe-night-2027-2');

  const url = `/api/events/${first.id}`;
  const renamed = await agent.put(`${url}/details`).send(eventInput({ name: 'Jazz Night' })).expect(200);
  assert.equal(renamed.body.event.slug, 'jazz-night');
  assert.equal(renamed.body.event.landingPage.hero.heading, 'Jazz Night');

  await agent.post(`${url}/status`).send({ action: 'publish' }).expect(200);
  const afterPublish = await agent.put(`${url}/details`).send(eventInput({ name: 'Blues Night' })).expect(200);
  assert.equal(afterPublish.body.event.slug, 'jazz-night');
});

test('event details are validated', async () => {
  const past = await agent.post('/api/events').send(eventInput({ startsAt: '2020-01-01T10:00:00Z' })).expect(422);
  assert.ok(past.body.fields.startsAt);
  const { startsAt } = eventInput();
  const ends = await agent.post('/api/events').send(eventInput({ startsAt, endsAt: startsAt, venue: '' })).expect(422);
  assert.deepEqual(Object.keys(ends.body.fields).sort(), ['endsAt', 'venue']);
});

test('landing page accepts known sections and rejects unsafe content', async () => {
  const event = await createEvent();
  const url = `/api/events/${event.id}/landing-page`;
  const withSection = (section) => ({ ...event.landingPage, sections: [{ id: 's1', title: 'Section', ...section }] });

  const saved = await agent.put(url).send(withSection({ type: 'faqs', content: { items: [{ question: 'Q', answer: 'A' }] } })).expect(200);
  assert.deepEqual(saved.body.event.landingPage.sections[0].content, { items: [{ question: 'Q', answer: 'A' }] });

  await agent.put(url).send(withSection({ type: 'sponsors', content: { items: [{ name: 'X', url: 'javascript:alert(1)' }] } })).expect(422);
  await agent.put(url).send(withSection({ type: 'about', content: { body: '', image: 'https://tracker.example/x.png' } })).expect(422);
  await agent.put(url).send(withSection({ type: 'script', content: {} })).expect(422);
});

test('form builder keeps name and email, and requires options for choice fields', async () => {
  const event = await createEvent();
  const url = `/api/events/${event.id}/form`;
  await agent.put(url).send({ fields: event.formFields.filter(({ id }) => id !== 'email') }).expect(422);
  await agent.put(url).send({ fields: [...event.formFields, { id: 'f1', label: 'Size', type: 'dropdown' }] }).expect(422);
  const size = { id: 'f1', label: 'Size', type: 'dropdown', options: ['S', 'M'] };
  const saved = await agent.put(url).send({ fields: [...event.formFields, size] }).expect(200);
  assert.deepEqual(saved.body.event.formFields.at(-1).options, ['S', 'M']);
});

test('tickets with registrations cannot be removed or reduced below the number taken', async () => {
  const event = await publishEvent(agent, { tickets: { tickets: [{ name: 'General', quantity: 5 }, { name: 'VIP', quantity: 2 }] } });
  await register(event, 'a@example.com').expect(201);
  await register(event, 'b@example.com').expect(201);
  const [general, vip] = event.availability.tickets;
  const url = `/api/events/${event.id}/tickets`;

  await agent.put(url).send(ticketInput({ tickets: [{ id: vip.id, name: 'VIP', quantity: 2 }] })).expect(409);
  await agent.put(url).send(ticketInput({ tickets: [{ id: general.id, name: 'General', quantity: 1 }] })).expect(422);
  await agent.put(url).send(ticketInput({ tickets: [{ id: general.id, name: 'General', quantity: 5 }], maxRegistrations: 1 })).expect(422);

  const saved = await agent.put(url).send(ticketInput({ tickets: [{ id: general.id, name: 'Standard', quantity: 3 }] })).expect(200);
  assert.equal(saved.body.event.availability.tickets[0].registeredCount, 2);
  assert.equal(saved.body.event.availability.seatsLeft, 1);
});

test('publish, close, reopen, unpublish and cancel control the public page', async () => {
  const draft = await createEvent();
  const publicUrl = `/api/public/events/${draft.slug}`;
  const act = (action) => agent.post(`/api/events/${draft.id}/status`).send({ action });
  const publicState = async () => (await request(app).get(publicUrl).expect(200)).body.event.availability.state;

  await request(app).get(publicUrl).expect(404);
  await act('publish').expect(200);
  assert.equal(await publicState(), 'open');
  await act('close').expect(200);
  assert.equal(await publicState(), 'closed');
  await register(draft, 'late@example.com').expect(409);
  await act('reopen').expect(200);
  assert.equal(await publicState(), 'open');
  await act('unpublish').expect(200);
  await request(app).get(publicUrl).expect(404);
  await act('publish').expect(200);
  await act('cancel').expect(200);
  assert.equal(await publicState(), 'cancelled');
  await act('publish').expect(409);
});

test('the online meeting link is hidden from the public page', async () => {
  const event = await createEvent({ mode: 'online', venue: '', onlineUrl: 'https://meet.example/secret' });
  await agent.post(`/api/events/${event.id}/status`).send({ action: 'publish' }).expect(200);
  const { body } = await request(app).get(`/api/public/events/${event.slug}`).expect(200);
  assert.ok(!JSON.stringify(body).includes('meet.example'));
});
