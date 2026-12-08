import { EMAIL_FIELD_ID, NAME_FIELD_ID } from '../../../shared/constants.js';
import { validateAnswers } from '../../../shared/formValidation.js';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { ApiError, invalidFields } from '../utils/ApiError.js';
import { generateRegistrationId } from '../utils/text.js';
import { getAvailability } from './availability.js';
import { sendConfirmationEmail } from './mailer.js';
import { releaseSeat, reserveSeat } from './seats.js';
import { deletePrivateFiles, isAcceptedFile, savePrivateFile } from './storage.js';

/** An event visitors may open. Cancelled events stay visible, so people with the link learn about it. */
export async function findPublicEvent(slug) {
  const event = await Event.findOne({
    slug,
    status: { $in: ['published', 'cancelled'] },
    firstPublishedAt: { $ne: null },
    takenDownAt: null,
  }).populate('organization', 'name logo isActive');
  if (!event?.organization?.isActive) throw new ApiError(404, 'This event does not exist or is not public');
  return event;
}

function checkSubmission(event, { ticketId, answers, files }) {
  const fileNames = Object.fromEntries(files.map((file) => [file.fieldname, file.originalname]));
  const submitted = Object.fromEntries(
    event.formFields.map((field) => [field.id, field.type === 'file' ? fileNames[field.id] : answers[field.id]]),
  );
  const errors = validateAnswers(event.formFields, submitted);

  for (const file of files) {
    const field = event.formFields.find(({ id, type }) => id === file.fieldname && type === 'file');
    if (field && !isAcceptedFile(file)) errors[field.id] = 'Upload a PDF, PNG, JPG, WebP or GIF file';
  }
  if (!event.tickets.some((ticket) => ticket.id === ticketId)) errors.ticketId = 'Choose a ticket';
  if (Object.keys(errors).length) throw invalidFields(errors);
}

async function toStoredValue(field, value, files) {
  if (field.type === 'file') {
    const file = files.find(({ fieldname }) => fieldname === field.id);
    return file ? savePrivateFile(file) : '';
  }
  if (field.type === 'checkbox') return value ?? [];
  const text = String(value ?? '').trim();
  return field.type === 'number' && text !== '' ? Number(text) : text;
}

const alreadyRegistered = () =>
  new ApiError(409, 'This email address is already registered for this event', {
    [EMAIL_FIELD_ID]: 'This email address is already registered',
  });

async function explainMissingSeat(slug) {
  const availability = getAvailability(await findPublicEvent(slug));
  return availability.isOpen
    ? new ApiError(409, 'That ticket just sold out. Please choose another one.', { ticketId: 'This ticket is sold out' })
    : new ApiError(409, availability.message);
}

async function saveRegistration(event, ticket, email, { answers: submitted, files }) {
  const answers = [];
  try {
    for (const field of event.formFields) {
      const value = await toStoredValue(field, submitted[field.id], files);
      answers.push({ fieldId: field.id, label: field.label, type: field.type, value });
    }
    return await Registration.create({
      registrationId: generateRegistrationId(),
      event: event._id,
      organization: event.organization._id,
      ticket: { id: ticket._id, name: ticket.name },
      participant: {
        name: answers.find(({ fieldId }) => fieldId === NAME_FIELD_ID).value,
        email,
        phone: answers.find(({ type }) => type === 'phone')?.value ?? '',
      },
      answers,
    });
  } catch (error) {
    await deletePrivateFiles(answers);
    throw error;
  }
}

export async function registerParticipant(slug, submission) {
  const event = await findPublicEvent(slug);
  checkSubmission(event, submission);

  const email = submission.answers[EMAIL_FIELD_ID].trim().toLowerCase();
  if (await Registration.exists({ event: event._id, 'participant.email': email })) throw alreadyRegistered();

  const ticket = event.tickets.id(submission.ticketId);
  const reserved = await reserveSeat(event._id, ticket._id);
  if (!reserved) throw await explainMissingSeat(slug);

  let registration;
  try {
    registration = await saveRegistration(event, ticket, email, submission);
  } catch (error) {
    await releaseSeat(event._id, ticket._id);
    // Two submissions with the same email at the same moment: the unique index lets one through.
    if (error.code === 11000 && error.keyPattern?.['participant.email']) throw alreadyRegistered();
    throw error;
  }

  // Not awaited: the visitor should not wait for the mail server.
  sendConfirmationEmail(event, registration);
  return registration;
}
