// Creates the admin, a demo organization and example events. Safe to run again: it only
// replaces the demo organization's own data and never touches other organizations.
import { EMAIL_FIELD_ID, NAME_FIELD_ID } from '../../../shared/constants.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { Admin } from '../models/Admin.js';
import { Event } from '../models/Event.js';
import { Organization } from '../models/Organization.js';
import { Registration } from '../models/Registration.js';
import { changeEventStatus, createEvent, deleteEvent } from '../services/events.js';
import { updateTickets } from '../services/seats.js';
import { hashPassword } from '../utils/passwords.js';
import { generateRegistrationId } from '../utils/text.js';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const {
  ADMIN_EMAIL = 'admin@marquee.test',
  ADMIN_PASSWORD = 'Admin@12345',
  DEMO_ORG_EMAIL = 'demo@marquee.test',
  DEMO_ORG_PASSWORD = 'Demo@12345',
} = process.env;

/** 10:00 in India on the day that is `days` from now. */
function morning(days) {
  const date = new Date(Date.now() + days * DAY).toISOString().slice(0, 10);
  return new Date(`${date}T10:00:00+05:30`);
}

const details = (organization, startsAt, overrides) => ({
  startsAt,
  endsAt: new Date(startsAt.getTime() + 8 * HOUR),
  timezone: 'Asia/Kolkata',
  mode: 'offline',
  organizerName: organization.name,
  organizerDetails: 'A student-run club that organizes technical events every semester.',
  contactEmail: organization.email,
  contactPhone: organization.phone,
  ...overrides,
});

const techFestSections = [
  { id: 'about', type: 'about', title: 'About TechFest', content: { body: '', image: '' } },
  {
    id: 'highlights', type: 'highlights', title: 'What to expect',
    content: { items: [
      { title: 'Two talk tracks', text: 'One for people starting out, one for people who already build things.' },
      { title: 'Six-hour hackathon', text: 'Teams of up to four. Problem statements are announced on the day.' },
      { title: 'Project expo', text: 'Show a project from your semester and get feedback.' },
      { title: 'Lunch included', text: 'Vegetarian and Jain options for everyone who registers.' },
    ] },
  },
  {
    id: 'schedule', type: 'schedule', title: 'Schedule',
    content: { items: [
      { time: '10:00 am', title: 'Check-in and breakfast', description: 'Bring your ticket on your phone.' },
      { time: '11:00 am', title: 'Opening talk', description: 'What we learned running a campus app for 9,000 students.' },
      { time: '12:00 pm', title: 'Hackathon starts', description: 'Labs 1 to 4' },
      { time: '2:00 pm', title: 'Talks and workshops', description: 'Main auditorium and seminar hall' },
      { time: '5:30 pm', title: 'Results and closing', description: '' },
    ] },
  },
  {
    id: 'speakers', type: 'speakers', title: 'Speakers',
    content: { items: [
      { name: 'Meera Kulkarni', role: 'Backend engineer', bio: 'Works on payment systems.', photo: '' },
      { name: 'Arjun Nair', role: 'Product designer', bio: 'Designs tools for teachers.', photo: '' },
      { name: 'Sana Qureshi', role: 'Robotics researcher', bio: 'Builds low-cost farm robots.', photo: '' },
    ] },
  },
  { id: 'venue', type: 'venue', title: 'Venue', content: { address: '', directions: 'Use Gate 2. Parking is behind Block C.', image: '' } },
  {
    id: 'faqs', type: 'faqs', title: 'Questions and answers',
    content: { items: [
      { question: 'Is it free?', answer: 'Yes, including lunch and the workshops.' },
      { question: 'Can I come without a team?', answer: 'Yes. We help people find a team at 11:45 am.' },
      { question: 'What should I bring?', answer: 'A laptop, its charger and your college ID card.' },
    ] },
  },
  { id: 'contact', type: 'contact', title: 'Contact us', content: { text: 'We usually answer within a day.' } },
];

const techFestFields = [
  { id: NAME_FIELD_ID, label: 'Full name', type: 'text', required: true },
  { id: EMAIL_FIELD_ID, label: 'Email', type: 'email', required: true },
  { id: 'phone', label: 'Phone', type: 'phone', required: true },
  { id: 'college', label: 'College / university', type: 'text', required: true },
  { id: 'year', label: 'Year of study', type: 'dropdown', options: ['1st year', '2nd year', '3rd year', '4th year'] },
  { id: 'interests', label: 'What are you interested in?', type: 'checkbox', options: ['Talks', 'Hackathon', 'Project expo'] },
];

const FIRST_NAMES = ['Aarav', 'Diya', 'Kabir', 'Ananya', 'Rohan', 'Ishita', 'Farhan', 'Nisha', 'Vikram', 'Tara'];
const LAST_NAMES = ['Sharma', 'Patil', 'Iyer', 'Khan', 'Das'];
const COLLEGES = ['City Engineering College', 'Institute of Science', 'National Arts College'];

/** Adds example participants over the past weeks and keeps the seat counts in step. */
async function addRegistrations(event, count, daysAgo) {
  const pick = (list, index) => list[index % list.length];
  const registrations = Array.from({ length: count }, (_, index) => {
    const name = `${pick(FIRST_NAMES, index)} ${LAST_NAMES[Math.floor(index / FIRST_NAMES.length) % LAST_NAMES.length]}`;
    const email = `${name.toLowerCase().replace(' ', '.')}@example.com`;
    const phone = `+91 90000 ${String(10000 + index * 37)}`;
    const values = {
      [NAME_FIELD_ID]: name, [EMAIL_FIELD_ID]: email, phone, college: pick(COLLEGES, index),
      year: pick(techFestFields[4].options, index), interests: techFestFields[5].options.slice(0, 1 + (index % 3)),
    };
    const ticket = event.tickets[index % 5 === 0 ? event.tickets.length - 1 : index % event.tickets.length];
    // Squaring puts more registrations on recent days.
    const createdAt = new Date(Date.now() - (daysAgo * (1 - ((index + 1) / (count + 1)) ** 0.5) * DAY + (index % 7) * HOUR / 2));
    return {
      registrationId: generateRegistrationId(),
      event: event._id,
      organization: event.organization,
      ticket: { id: ticket._id, name: ticket.name },
      participant: { name, email, phone },
      answers: event.formFields.map(({ id, label, type }) => ({ fieldId: id, label, type, value: values[id] ?? '' })),
      emailStatus: 'saved',
      createdAt,
    };
  });
  await Registration.insertMany(registrations);

  for (const ticket of event.tickets) {
    ticket.registeredCount = registrations.filter((registration) => registration.ticket.id === ticket._id).length;
  }
  event.registeredCount = count;
  await event.save();
}

async function seedTechFest(organization) {
  const startsAt = morning(45);
  let event = await createEvent(organization, details(organization, startsAt, {
    name: `TechFest ${startsAt.getFullYear()}`,
    description: 'A full day of talks, workshops and a six-hour hackathon, open to students of every branch and year.',
    category: 'College fest',
    venue: 'Main Auditorium, City Engineering College, Pune',
  }));
  event.landingPage.hero.subheading = 'One day of talks, workshops and a hackathon. Open to every branch and year.';
  event.landingPage.sections = techFestSections;
  event.formFields = techFestFields;
  await event.save();
  event = await updateTickets(event._id, {
    tickets: [
      { name: 'General', description: 'Open to everyone', quantity: 120 },
      { name: 'Student pass', description: 'Bring your college ID card', quantity: 200 },
      { name: 'VIP', description: 'Front-row seats for guests', quantity: 10 },
    ],
    maxRegistrations: 300,
    registrationOpensAt: new Date(Date.now() - 30 * DAY),
    registrationClosesAt: new Date(startsAt.getTime() - DAY),
  });
  await changeEventStatus(event, 'publish');
  await addRegistrations(event, 48, 21);
  return event;
}

async function seedWebinarDraft(organization) {
  return createEvent(organization, details(organization, morning(20), {
    name: 'Git for Beginners',
    description: 'A two-hour online session on commits, branches and pull requests.',
    category: 'Webinar',
    mode: 'online',
  }));
}

async function seedPastMeetup(organization) {
  const event = await createEvent(organization, details(organization, morning(10), {
    name: 'Open Source Meetup',
    description: 'An evening of short talks by contributors to open-source projects.',
    category: 'Meetup',
    venue: 'Seminar Hall, City Engineering College, Pune',
  }));
  await changeEventStatus(event, 'publish');
  // New events must start in the future, so this one is moved to the past afterwards.
  event.startsAt = morning(-14);
  event.endsAt = new Date(morning(-14).getTime() + 3 * HOUR);
  event.registrationOpensAt = morning(-40);
  event.registrationClosesAt = morning(-14);
  await event.save();
  return event;
}

async function seed() {
  await connectDatabase();

  await Admin.findOneAndUpdate(
    { email: ADMIN_EMAIL.toLowerCase() },
    { passwordHash: await hashPassword(ADMIN_PASSWORD) },
    { upsert: true },
  );

  const organization = await Organization.findOneAndUpdate(
    { email: DEMO_ORG_EMAIL.toLowerCase() },
    {
      name: 'City Tech Club',
      phone: '+91 90000 12345',
      passwordHash: await hashPassword(DEMO_ORG_PASSWORD),
      description: 'Student technology club of City Engineering College.',
      isActive: true,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  for (const event of await Event.find({ organization: organization._id })) await deleteEvent(event);
  const techFest = await seedTechFest(organization);
  await seedWebinarDraft(organization);
  await seedPastMeetup(organization);

  console.log(`Organization  ${DEMO_ORG_EMAIL} / ${DEMO_ORG_PASSWORD}`);
  console.log(`Admin         ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log(`Public page   /event/${techFest.slug}`);
}

try {
  await seed();
} catch (error) {
  console.error('Seeding failed:', error.message);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
