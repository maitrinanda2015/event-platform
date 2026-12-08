const CLOSED_MESSAGES = {
  cancelled: 'This event has been cancelled.',
  ended: 'This event has ended.',
  closed: 'Registration is closed.',
  deadline_passed: 'Registration is closed. The last date has passed.',
  sold_out: 'All seats are taken.',
  not_open_yet: 'Registration has not opened yet.',
  not_published: 'This event is not open to the public.',
};

function findState(event, seatsLeft, now) {
  if (event.status === 'cancelled') return 'cancelled';
  if (event.endsAt <= now) return 'ended';
  if (event.status !== 'published' || event.takenDownAt) return 'not_published';
  if (event.registrationClosed) return 'closed';
  if (event.registrationClosesAt <= now) return 'deadline_passed';
  if (seatsLeft === 0) return 'sold_out';
  if (event.registrationOpensAt > now) return 'not_open_yet';
  return 'open';
}

/** Seats left and whether people can register now. reserveSeat applies the same rules atomically. */
export function getAvailability(event, now = new Date()) {
  const eventSeatsLeft =
    event.maxRegistrations === null ? Infinity : Math.max(0, event.maxRegistrations - event.registeredCount);

  const tickets = event.tickets.map((ticket) => ({
    id: String(ticket._id),
    name: ticket.name,
    description: ticket.description,
    quantity: ticket.quantity,
    registeredCount: ticket.registeredCount,
    // A ticket can never have more seats left than the whole event.
    seatsLeft: Math.min(eventSeatsLeft, Math.max(0, ticket.quantity - ticket.registeredCount)),
  }));

  const ticketSeatsLeft = tickets.reduce(
    (total, ticket) => total + Math.max(0, ticket.quantity - ticket.registeredCount),
    0,
  );
  const seatsLeft = Math.min(eventSeatsLeft, ticketSeatsLeft);
  const state = findState(event, seatsLeft, now);

  return { state, isOpen: state === 'open', message: CLOSED_MESSAGES[state] ?? '', seatsLeft, tickets };
}
