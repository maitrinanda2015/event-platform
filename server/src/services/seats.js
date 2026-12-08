import { Event } from '../models/Event.js';
import { ApiError, invalidFields } from '../utils/ApiError.js';

const eventHasSeat = {
  $or: [{ $eq: ['$maxRegistrations', null] }, { $lt: ['$registeredCount', '$maxRegistrations'] }],
};

const ticketHasSeat = (ticketId) => ({
  $anyElementTrue: {
    $map: {
      input: '$tickets',
      as: 'ticket',
      in: {
        $and: [
          { $eq: ['$$ticket._id', ticketId] },
          { $lt: ['$$ticket.registeredCount', '$$ticket.quantity'] },
        ],
      },
    },
  },
});

/**
 * Takes one seat, or returns null if registration is not possible right now.
 *
 * The check and the increment are a single update, which MongoDB applies to a document
 * atomically. When two people want the last seat, the second update no longer matches
 * the filter. Reading the count first and saving it later would oversell.
 */
export function reserveSeat(eventId, ticketId) {
  const now = new Date();
  return Event.findOneAndUpdate(
    {
      _id: eventId,
      status: 'published',
      takenDownAt: null,
      registrationClosed: false,
      registrationOpensAt: { $lte: now },
      registrationClosesAt: { $gt: now },
      endsAt: { $gt: now },
      $expr: { $and: [eventHasSeat, ticketHasSeat(ticketId)] },
    },
    { $inc: { registeredCount: 1, 'tickets.$[ticket].registeredCount': 1, seatRevision: 1 } },
    { arrayFilters: [{ 'ticket._id': ticketId }], new: true },
  );
}

/** Gives the seat back when the registration could not be saved after reserving. */
export function releaseSeat(eventId, ticketId) {
  return Event.updateOne(
    { _id: eventId },
    { $inc: { registeredCount: -1, 'tickets.$[ticket].registeredCount': -1, seatRevision: 1 } },
    { arrayFilters: [{ 'ticket._id': ticketId }] },
  );
}

function assertSettingsFit(event, settings) {
  const errors = {};
  if (settings.registrationClosesAt > event.endsAt) {
    errors.registrationClosesAt = 'Registration must close before the event ends';
  }
  if (settings.maxRegistrations !== null && settings.maxRegistrations < event.registeredCount) {
    errors.maxRegistrations = `${event.registeredCount} people have already registered`;
  }
  if (Object.keys(errors).length) throw invalidFields(errors);
}

/** Applies the organizer's edits while keeping each ticket's id and registration count. */
function mergeTickets(event, submittedTickets) {
  const remaining = new Map(event.tickets.map((ticket) => [ticket.id, ticket]));
  const errors = {};

  const merged = submittedTickets.map(({ id, ...details }, index) => {
    const current = remaining.get(id);
    remaining.delete(id);
    const registeredCount = current?.registeredCount ?? 0;
    if (details.quantity < registeredCount) {
      errors[`tickets.${index}.quantity`] = `${registeredCount} people already have this ticket`;
    }
    return { ...details, registeredCount, ...(current && { _id: current._id }) };
  });

  const removedInUse = [...remaining.values()].find((ticket) => ticket.registeredCount > 0);
  if (removedInUse) {
    throw new ApiError(409, `"${removedInUse.name}" already has registrations, so it cannot be removed`);
  }
  if (Object.keys(errors).length) throw invalidFields(errors);
  return merged;
}

/**
 * Saves the ticket list without losing registrations that arrive meanwhile. The write only
 * applies if seatRevision is unchanged since the read; otherwise read again and retry.
 */
export async function updateTickets(eventId, { tickets, ...settings }) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const event = await Event.findById(eventId);
    if (!event) throw new ApiError(404, 'Event not found');
    assertSettingsFit(event, settings);
    const updated = await Event.findOneAndUpdate(
      { _id: eventId, seatRevision: event.seatRevision },
      { $set: { ...settings, tickets: mergeTickets(event, tickets) }, $inc: { seatRevision: 1 } },
      { new: true, runValidators: true },
    );
    if (updated) return updated;
  }
  throw new ApiError(409, 'People are registering right now. Please save again.');
}
