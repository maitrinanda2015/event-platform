import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { changeEventStatus, createEvent, deleteEvent, updateEventDetails } from '../services/events.js';
import { updateTickets } from '../services/seats.js';
import { serializeEventSummary, serializeOwnEvent, serializeRegistrationRow } from '../services/serializers.js';

const sendEvent = (res, event, status = 200) => res.status(status).json({ event: serializeOwnEvent(event) });

const findSummaries = (organization, sort) =>
  Event.find({ organization: organization._id }).select('-landingPage -formFields -description').sort(sort);

export async function getDashboard(req, res) {
  const now = new Date();
  const ownRecords = { organization: req.organization._id };
  const [events, registrationCount, recent] = await Promise.all([
    findSummaries(req.organization, { startsAt: 1 }),
    Registration.countDocuments(ownRecords),
    Registration.find(ownRecords).select('-answers').sort({ createdAt: -1 }).limit(6).populate('event', 'name'),
  ]);
  const running = events.filter((event) => event.status !== 'cancelled');
  const upcoming = running.filter((event) => event.endsAt > now);
  const past = running.filter((event) => event.endsAt <= now).reverse();

  res.json({
    totals: {
      events: events.length,
      activeEvents: upcoming.filter((event) => event.status === 'published' && !event.takenDownAt).length,
      registrations: registrationCount,
    },
    upcoming: upcoming.slice(0, 5).map(serializeEventSummary),
    past: past.slice(0, 5).map(serializeEventSummary),
    recentRegistrations: recent.map((registration) => ({
      ...serializeRegistrationRow(registration),
      event: registration.event && { id: registration.event.id, name: registration.event.name },
    })),
  });
}

export async function listEvents(req, res) {
  const events = await findSummaries(req.organization, { startsAt: -1 });
  res.json({ events: events.map(serializeEventSummary) });
}

export async function create(req, res) {
  sendEvent(res, await createEvent(req.organization, req.body), 201);
}

export function getEvent(req, res) {
  sendEvent(res, req.event);
}

export async function updateDetails(req, res) {
  sendEvent(res, await updateEventDetails(req.event, req.body));
}

export async function updateLandingPage(req, res) {
  req.event.landingPage = req.body;
  sendEvent(res, await req.event.save());
}

export async function updateForm(req, res) {
  req.event.formFields = req.body.fields;
  sendEvent(res, await req.event.save());
}

export async function updateTicketSettings(req, res) {
  sendEvent(res, await updateTickets(req.event._id, req.body));
}

export async function updateStatus(req, res) {
  sendEvent(res, await changeEventStatus(req.event, req.body.action));
}

export async function remove(req, res) {
  await deleteEvent(req.event);
  res.status(204).end();
}
