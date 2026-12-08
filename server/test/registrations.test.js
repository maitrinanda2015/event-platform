import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { answersFor, app, publishEvent, register, request, signUp, startDatabase, stopDatabase, ticketInput } from './helpers.js';

let agent;
before(async () => {
  await startDatabase();
  agent = await signUp();
});
after(stopDatabase);

const ownEvent = async (id) => (await agent.get(`/api/events/${id}`).expect(200)).body.event;
const countStatus = (responses, status) => responses.filter((response) => response.status === status).length;

test('a registration stores every answer, takes a seat and has a confirmation page', async () => {
  const event = await publishEvent(agent, {
    fields: [
      { id: 'diet', label: 'Diet', type: 'checkbox', options: ['Vegan', 'Jain'] },
      { id: 'age', label: 'Age', type: 'number', rules: { min: 18, max: 60 } },
    ],
  });
  const { body } = await register(event, 'Asha@Example.com', { answers: { diet: ['Jain'], age: '21' } }).expect(201);
  assert.match(body.registrationId, /^REG-[2-9A-Z]{5}-[2-9A-Z]{5}$/);

  const confirmation = await request(app).get(`/api/public/events/${event.slug}/registrations/${body.registrationId}`).expect(200);
  assert.equal(confirmation.body.registration.ticket, 'General');

  const list = await agent.get(`/api/events/${event.id}/registrations`).expect(200);
  const detail = await agent.get(`/api/events/${event.id}/registrations/${list.body.items[0].id}`).expect(200);
  const values = Object.fromEntries(detail.body.registration.answers.map(({ fieldId, value }) => [fieldId, value]));
  assert.deepEqual(values, { full_name: 'Asha Rao', email: 'Asha@Example.com', phone: '9876543210', diet: ['Jain'], age: 21 });
  assert.equal((await ownEvent(event.id)).availability.seatsLeft, 9);
});

test('the server validates answers itself', async () => {
  const event = await publishEvent(agent, {
    fields: [
      { id: 'size', label: 'Size', type: 'radio', options: ['S', 'M'], required: true },
      { id: 'age', label: 'Age', type: 'number', rules: { min: 18, max: null } },
      { id: 'born', label: 'Born', type: 'date' },
      { id: 'bio', label: 'Bio', type: 'textarea', rules: { minLength: 5, maxLength: null } },
    ],
  });
  const answers = { full_name: ' ', phone: '12', size: 'XXL', age: '12', born: '2027-02-31', bio: 'hey' };
  const { body } = await register(event, 'not-an-email', { answers }).expect(422);
  assert.deepEqual(Object.keys(body.fields).sort(), ['age', 'bio', 'born', 'email', 'full_name', 'phone', 'size']);
  assert.equal((await ownEvent(event.id)).registeredCount, 0);
});

test('the last seats are never oversold when many people register at once', async () => {
  const event = await publishEvent(agent, { tickets: { tickets: [{ name: 'General', quantity: 5 }] } });
  const responses = await Promise.all(Array.from({ length: 25 }, (_, i) => register(event, `rush${i}@example.com`)));
  assert.equal(countStatus(responses, 201), 5);
  assert.equal(countStatus(responses, 409), 20);
  const after = await ownEvent(event.id);
  assert.equal(after.registeredCount, 5);
  assert.equal(after.availability.state, 'sold_out');
});

test('the event limit applies across ticket categories', async () => {
  const tickets = [{ name: 'General', quantity: 5 }, { name: 'VIP', quantity: 5 }];
  const event = await publishEvent(agent, { tickets: { tickets, maxRegistrations: 3 } });
  const responses = await Promise.all(Array.from({ length: 8 }, (_, i) => register(event, `cap${i}@example.com`, { ticket: i % 2 })));
  assert.equal(countStatus(responses, 201), 3);
});

test('one email registers once, even when submitted twice at the same moment', async () => {
  const event = await publishEvent(agent);
  const responses = await Promise.all([1, 2, 3, 4].map(() => register(event, 'twice@example.com')));
  assert.equal(countStatus(responses, 201), 1);
  assert.equal(countStatus(responses, 409), 3);
  assert.equal((await ownEvent(event.id)).registeredCount, 1); // The seats of failed attempts were returned
});

test('editing tickets while people register loses no registrations', async () => {
  const event = await publishEvent(agent, { tickets: { tickets: [{ name: 'General', quantity: 50 }] } });
  const { id } = event.availability.tickets[0];
  const edit = () => agent.put(`/api/events/${event.id}/tickets`).send(ticketInput({ tickets: [{ id, name: 'General', quantity: 60 }] }));
  const registrations = Array.from({ length: 15 }, (_, i) => register(event, `busy${i}@example.com`));
  const responses = await Promise.all([...registrations, edit(), edit()]);
  assert.equal(countStatus(responses.slice(0, 15), 201), 15);
  const after = await ownEvent(event.id);
  assert.equal(after.registeredCount, 15);
  assert.equal(after.availability.tickets[0].registeredCount, 15);
});

test('registration respects the opening and closing dates', async () => {
  const event = await publishEvent(agent);
  const { Event } = await import('../src/models/Event.js');
  const hour = 3_600_000;
  await Event.updateOne({ _id: event.id }, { registrationClosesAt: new Date(Date.now() - hour) });
  assert.match((await register(event, 'late@example.com').expect(409)).body.message, /last date has passed/);
  await Event.updateOne({ _id: event.id }, { registrationOpensAt: new Date(Date.now() + hour), registrationClosesAt: new Date(Date.now() + 2 * hour) });
  assert.match((await register(event, 'early@example.com').expect(409)).body.message, /not opened/);
});

test('file answers are checked by content and downloadable only by the organizer', async () => {
  const event = await publishEvent(agent, { fields: [{ id: 'resume', label: 'Resume', type: 'file', required: true }] });
  await register(event, 'nofile@example.com').expect(422);
  await register(event, 'fake@example.com').attach('resume', Buffer.from('<script>'), 'resume.pdf').expect(422);
  await register(event, 'real@example.com').attach('resume', Buffer.from('%PDF-1.4 test'), 'resume.pdf').expect(201);

  const { body } = await agent.get(`/api/events/${event.id}/registrations`).expect(200);
  const fileUrl = `/api/events/${event.id}/registrations/${body.items[0].id}/files/resume`;
  const download = await agent.get(fileUrl).expect(200);
  assert.match(download.headers['content-disposition'], /attachment; filename="?resume.pdf"?/);
  await request(app).get(fileUrl).expect(401);
  await (await signUp()).get(fileUrl).expect(404);
});

test('participants can be searched, filtered and exported safely', async () => {
  const event = await publishEvent(agent, { tickets: { tickets: [{ name: 'General', quantity: 9 }, { name: 'VIP', quantity: 9 }] } });
  await register(event, 'asha@example.com').expect(201);
  await register(event, 'evil@example.com', { ticket: 1, answers: { full_name: '=HYPERLINK("http://x")', phone: '+91 90000 11111' } }).expect(201);

  const url = `/api/events/${event.id}/registrations`;
  const total = async (query) => (await agent.get(url).query(query).expect(200)).body.total;
  assert.equal(await total({}), 2);
  assert.equal(await total({ search: 'ASHA' }), 1);
  assert.equal(await total({ search: '90000' }), 1);
  assert.equal(await total({ search: '.*' }), 0);
  assert.equal(await total({ ticket: event.availability.tickets[1].id }), 1);
  assert.equal(await total({ from: new Date(Date.now() + 1000).toISOString() }), 0);

  // Remove the phone field: earlier answers must still be exported.
  await agent.put(`/api/events/${event.id}/form`).send({ fields: event.formFields.filter(({ id }) => id !== 'phone') }).expect(200);
  const { text } = await agent.get(`${url}/export`).expect(200);
  assert.match(text, /Phone \(removed field\)/);
  assert.match(text, /"'=HYPERLINK\(""http:\/\/x""\)"/);
  assert.match(text, /,\+91 90000 11111/);
});

test('deleting an event deletes its registrations', async () => {
  const event = await publishEvent(agent);
  const { body } = await register(event, 'gone@example.com').expect(201);
  await agent.delete(`/api/events/${event.id}`).expect(204);
  await request(app).get(`/api/public/events/${event.slug}/registrations/${body.registrationId}`).expect(404);
  const { Registration } = await import('../src/models/Registration.js');
  assert.equal(await Registration.countDocuments({ event: event.id }), 0);
});

test('malformed submissions get a clear client error', async () => {
  const event = await publishEvent(agent);
  const post = () => request(app).post(`/api/public/events/${event.slug}/registrations`);
  await post().field('ticketId', 'x').field('answers', '{broken').expect(422);
  await post().field('ticketId', 'x').field('answers', JSON.stringify(answersFor('a@example.com'))).expect(422);
  await post().expect(422);
});
