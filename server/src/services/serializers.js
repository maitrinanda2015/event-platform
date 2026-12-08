// What each audience may see. Responses are built field by field, so a field added to a
// model later is never exposed by accident.
import { getAvailability } from './availability.js';

export const serializeOrganization = (organization) => ({
  id: organization.id,
  name: organization.name,
  email: organization.email,
  phone: organization.phone,
  logo: organization.logo,
  description: organization.description,
});

const sharedEventFields = (event) => ({
  slug: event.slug,
  name: event.name,
  description: event.description,
  category: event.category,
  startsAt: event.startsAt,
  endsAt: event.endsAt,
  timezone: event.timezone,
  mode: event.mode,
  venue: event.venue,
  organizerName: event.organizerName,
  organizerDetails: event.organizerDetails,
  contactEmail: event.contactEmail,
  contactPhone: event.contactPhone,
  banner: event.banner,
  logo: event.logo,
  landingPage: event.landingPage,
  formFields: event.formFields,
  registrationOpensAt: event.registrationOpensAt,
  registrationClosesAt: event.registrationClosesAt,
  availability: getAvailability(event),
});

/** For visitors. The online meeting link is left out: only registered people get it. */
export const serializePublicEvent = (event) => ({
  ...sharedEventFields(event),
  organization: { name: event.organization.name, logo: event.organization.logo },
});

/** For the organization that owns the event. */
export const serializeOwnEvent = (event) => ({
  id: event.id,
  ...sharedEventFields(event),
  onlineUrl: event.onlineUrl,
  maxRegistrations: event.maxRegistrations,
  registeredCount: event.registeredCount,
  status: event.status,
  registrationClosed: event.registrationClosed,
  takenDownAt: event.takenDownAt,
  takedownReason: event.takedownReason,
});

/** A row in an event list, without the page and form content. */
export const serializeEventSummary = (event) => ({
  id: event.id,
  slug: event.slug,
  name: event.name,
  category: event.category,
  startsAt: event.startsAt,
  endsAt: event.endsAt,
  timezone: event.timezone,
  mode: event.mode,
  venue: event.venue,
  banner: event.banner,
  status: event.status,
  takenDownAt: event.takenDownAt,
  registeredCount: event.registeredCount,
  availability: getAvailability(event),
});

const serializeAnswer = ({ fieldId, label, type, value }) => ({
  fieldId,
  label,
  type,
  value: type === 'file' ? value?.name ?? '' : value, // Never reveal the path on disk
});

export const serializeRegistrationRow = (registration) => ({
  id: registration.id,
  registrationId: registration.registrationId,
  ticket: registration.ticket.name,
  participant: registration.participant,
  createdAt: registration.createdAt,
});

export const serializeRegistration = (registration) => ({
  ...serializeRegistrationRow(registration),
  emailStatus: registration.emailStatus,
  answers: registration.answers.map(serializeAnswer),
});

/** The confirmation page. Whoever has the ID can open it, so it shows only what is on the ticket. */
export const serializeConfirmation = ({ registrationId, participant, ticket, event }) => ({
  registration: { registrationId, name: participant.name, email: participant.email, ticket: ticket.name },
  event: {
    name: event.name,
    slug: event.slug,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    timezone: event.timezone,
    mode: event.mode,
    venue: event.venue,
    onlineUrl: event.onlineUrl,
    contactEmail: event.contactEmail,
    isCancelled: event.status === 'cancelled',
    theme: event.landingPage.theme,
  },
});
