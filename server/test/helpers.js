// Tests run against a real MongoDB in a separate database that is wiped each time.
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.MONGODB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/marquee_test';
process.env.STORAGE_DIR = mkdtempSync(path.join(tmpdir(), 'marquee-test-'));
process.env.SMTP_HOST = '';

// Imported after the variables are set, because config/env.js reads them on load.
const { default: mongoose } = await import('mongoose');
const { default: request } = await import('supertest');
const { createApp } = await import('../src/app.js');
const { connectDatabase, disconnectDatabase } = await import('../src/config/db.js');

export const app = createApp();
export { request };

export async function startDatabase() {
  await connectDatabase();
  for (const model of Object.values(mongoose.models)) await model.deleteMany();
}

export async function stopDatabase() {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
}

let counter = 0;

export const organizationInput = (overrides) => {
  counter += 1;
  return { name: `Org ${counter}`, email: `org${counter}@example.com`, phone: '+91 98765 43210', password: 'correct-horse', ...overrides };
};

/** Signs up a new organization and returns an agent that keeps its session cookie. */
export async function signUp() {
  const agent = request.agent(app);
  await agent.post('/api/auth/signup').send(organizationInput()).expect(201);
  return agent;
}

const daysFromNow = (days) => new Date(Date.now() + days * 86_400_000).toISOString();

export const eventInput = (overrides) => ({
  name: 'TechFest 2027',
  description: 'Two tracks of talks and a hackathon.',
  category: 'Conference',
  startsAt: daysFromNow(30),
  endsAt: daysFromNow(30.3),
  timezone: 'Asia/Kolkata',
  mode: 'offline',
  venue: 'Main auditorium',
  organizerName: 'Student council',
  contactEmail: 'council@example.com',
  ...overrides,
});

export const ticketInput = (overrides) => ({
  tickets: [{ name: 'General', quantity: 10 }],
  maxRegistrations: null,
  registrationOpensAt: daysFromNow(-1),
  registrationClosesAt: daysFromNow(20),
  ...overrides,
});

/** Creates an event with the given tickets, publishes it and returns the latest version. */
export async function publishEvent(agent, { tickets, fields } = {}) {
  const { body } = await agent.post('/api/events').send(eventInput()).expect(201);
  const base = `/api/events/${body.event.id}`;
  await agent.put(`${base}/tickets`).send(ticketInput(tickets)).expect(200);
  if (fields) await agent.put(`${base}/form`).send({ fields: [...body.event.formFields, ...fields] }).expect(200);
  const published = await agent.post(`${base}/status`).send({ action: 'publish' }).expect(200);
  return published.body.event;
}

export const answersFor = (email, overrides) => ({ full_name: 'Asha Rao', email, phone: '9876543210', ...overrides });

export function register(event, email, { ticket = 0, answers = {} } = {}) {
  return request(app)
    .post(`/api/public/events/${event.slug}/registrations`)
    .field('ticketId', event.availability.tickets[ticket].id)
    .field('answers', JSON.stringify(answersFor(email, answers)));
}
