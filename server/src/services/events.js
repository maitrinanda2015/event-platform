import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { ApiError, invalidFields } from '../utils/ApiError.js';
import { slugify } from '../utils/text.js';
import { defaultFormFields, defaultLandingPage, defaultTickets } from './eventDefaults.js';
import { deletePrivateFiles } from './storage.js';

const MAX_SLUG_ATTEMPTS = 50;

const isSlugConflict = (error) => error.code === 11000 && Boolean(error.keyPattern?.slug);

/** Saves with the first free slug: techfest, techfest-2, techfest-3... The unique index decides ties. */
async function saveWithUniqueSlug(event) {
  const base = slugify(event.name);
  for (let number = 1; number <= MAX_SLUG_ATTEMPTS; number += 1) {
    event.slug = number === 1 ? base : `${base}-${number}`;
    if (await Event.exists({ slug: event.slug, _id: { $ne: event._id } })) continue;
    try {
      return await event.save();
    } catch (error) {
      if (!isSlugConflict(error)) throw error;
    }
  }
  throw new ApiError(409, 'Many events already use this name. Please choose a more specific one.');
}

export async function createEvent(organization, details) {
  if (details.startsAt <= new Date()) throw invalidFields({ startsAt: 'The event must start in the future' });
  return saveWithUniqueSlug(
    new Event({
      ...details,
      organization: organization._id,
      landingPage: defaultLandingPage(details),
      formFields: defaultFormFields(),
      tickets: defaultTickets(),
      registrationOpensAt: new Date(),
      registrationClosesAt: details.startsAt,
    }),
  );
}

export async function updateEventDetails(event, details) {
  const closedAtStart = event.registrationClosesAt.getTime() === event.startsAt.getTime();
  const nameChanged = event.name !== details.name;
  const headingFollowsName = event.landingPage.hero.heading === event.name;
  event.set(details);

  // Keep the registration deadline in step when the event moves.
  if (closedAtStart) event.registrationClosesAt = event.startsAt;
  if (event.registrationClosesAt > event.endsAt) event.registrationClosesAt = event.endsAt;
  if (event.registrationOpensAt >= event.registrationClosesAt) {
    throw invalidFields({ startsAt: 'Registration would open after it closes. Change the registration dates first.' });
  }
  if (nameChanged && headingFollowsName) event.landingPage.hero.heading = event.name;

  // The public link follows the name until the event is first published. After that people have it.
  if (nameChanged && !event.firstPublishedAt) return saveWithUniqueSlug(event);
  return event.save();
}

const statusActions = {
  publish(event) {
    if (event.endsAt <= new Date()) throw new ApiError(409, 'This event has already ended. Change its date to publish it.');
    if (event.registrationClosesAt <= new Date()) {
      throw new ApiError(409, 'The registration closing date has passed. Change it under Tickets to publish.');
    }
    event.status = 'published';
    event.firstPublishedAt ??= new Date();
  },
  unpublish(event) {
    event.status = 'draft';
  },
  close(event) {
    event.registrationClosed = true;
  },
  reopen(event) {
    event.registrationClosed = false;
  },
  cancel(event) {
    event.status = 'cancelled';
  },
};

export function changeEventStatus(event, action) {
  if (event.status === 'cancelled') throw new ApiError(409, 'This event was cancelled and its status can no longer change');
  if (event.takenDownAt && action === 'publish') {
    throw new ApiError(403, 'This event was taken down by the platform and cannot be published');
  }
  statusActions[action](event);
  return event.save();
}

export async function deleteEvent(event) {
  // Remove the event first, so nobody can register while its registrations are being deleted.
  await event.deleteOne();
  const withFiles = await Registration.find({ event: event._id, 'answers.type': 'file' }).select('answers').lean();
  await Promise.all(withFiles.map((registration) => deletePrivateFiles(registration.answers)));
  await Registration.deleteMany({ event: event._id });
}
