// Converts between the API's event (start and end instants) and the details form (date and times).
import { isValidEmail, isValidPhone } from '@shared/formValidation';
import { browserTimezone, fromInputs, toDateInput, toTimeInput } from '@/lib/format';

const TEXT_FIELDS = [
  'name', 'description', 'category', 'mode', 'venue', 'onlineUrl', 'organizerName',
  'organizerDetails', 'contactEmail', 'contactPhone', 'banner', 'logo',
];

export const emptyDetails = (organization) => ({
  ...Object.fromEntries(TEXT_FIELDS.map((field) => [field, ''])),
  mode: 'offline',
  organizerName: organization.name,
  contactEmail: organization.email,
  contactPhone: organization.phone,
  date: '',
  startTime: '10:00',
  endTime: '17:00',
});

export const toDetailsDraft = (event) => ({
  ...Object.fromEntries(TEXT_FIELDS.map((field) => [field, event[field]])),
  date: toDateInput(event.startsAt),
  startTime: toTimeInput(event.startsAt),
  endTime: toTimeInput(event.endsAt),
});

export const toDetailsBody = ({ date, startTime, endTime, ...details }) => ({
  ...details,
  startsAt: fromInputs(date, startTime),
  endsAt: fromInputs(date, endTime),
  timezone: browserTimezone(),
});

export function validateDetails(draft) {
  const errors = {};
  const requireText = (field, message) => {
    if (!draft[field].trim()) errors[field] = message;
  };
  requireText('name', 'Event name is required');
  requireText('description', 'Description is required');
  requireText('category', 'Choose a category');
  requireText('organizerName', 'Organizer name is required');
  if (draft.mode === 'offline') requireText('venue', 'Venue is required for an offline event');

  if (!draft.date || !draft.startTime) errors.startsAt = 'Choose a date and start time';
  if (!draft.endTime) errors.endsAt = 'End time is required';
  else if (draft.endTime <= draft.startTime) errors.endsAt = 'End time must be after the start time';

  if (!isValidEmail(draft.contactEmail.trim())) errors.contactEmail = 'Enter a valid email address';
  if (draft.contactPhone.trim() && !isValidPhone(draft.contactPhone.trim())) {
    errors.contactPhone = 'Enter a valid phone number, 7 to 15 digits';
  }
  return errors;
}
