// One implementation of the registration form rules. The public page uses it for
// instant feedback and the API runs it again, because client checks can be bypassed.

const EMAIL_PATTERN = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/;
const PHONE_CHARACTERS = /^\+?[\d\s().-]+$/;
const MAX_TEXT = 500;
const MAX_LONG_TEXT = 5000;

export function isValidEmail(value) {
  return value.length <= 254 && EMAIL_PATTERN.test(value);
}

export function isValidPhone(value) {
  const digits = value.replace(/\D/g, '');
  return PHONE_CHARACTERS.test(value) && digits.length >= 7 && digits.length <= 15;
}

export function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // The round trip rejects impossible dates such as 2027-02-31.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

const isSet = (rule) => rule !== null && rule !== undefined && rule !== '';

function isEmpty(value) {
  if (Array.isArray(value)) return value.length === 0;
  return value === undefined || value === null || String(value).trim() === '';
}

function validateText(field, value) {
  const rules = field.rules ?? {};
  if (isSet(rules.minLength) && value.length < rules.minLength) {
    return `Use at least ${rules.minLength} characters`;
  }
  if (isSet(rules.maxLength) && value.length > rules.maxLength) {
    return `Use at most ${rules.maxLength} characters`;
  }
  const limit = field.type === 'textarea' ? MAX_LONG_TEXT : MAX_TEXT;
  return value.length > limit ? `Use at most ${limit} characters` : null;
}

function validateNumber(field, value) {
  const rules = field.rules ?? {};
  const number = Number(value);
  if (!Number.isFinite(number)) return 'Enter a number';
  if (isSet(rules.min) && number < rules.min) return `Must be ${rules.min} or more`;
  if (isSet(rules.max) && number > rules.max) return `Must be ${rules.max} or less`;
  return null;
}

/** Returns an error message for one answer, or null when the answer is fine. */
export function validateAnswer(field, rawValue) {
  if (isEmpty(rawValue)) {
    return field.required ? `${field.label} is required` : null;
  }

  if (field.type === 'file') return null; // The server checks file contents separately.

  if (field.type === 'checkbox') {
    const isListed = Array.isArray(rawValue) && rawValue.every((option) => field.options.includes(option));
    return isListed ? null : 'Choose from the listed options';
  }

  if (typeof rawValue !== 'string' && typeof rawValue !== 'number') return 'This answer is not valid';
  const value = String(rawValue).trim();

  switch (field.type) {
    case 'email':
      return isValidEmail(value) ? null : 'Enter a valid email address';
    case 'phone':
      return isValidPhone(value) ? null : 'Enter a valid phone number, 7 to 15 digits';
    case 'date':
      return isValidDate(value) ? null : 'Enter a valid date';
    case 'dropdown':
    case 'radio':
      return field.options.includes(value) ? null : 'Choose one of the listed options';
    case 'number':
      return validateNumber(field, value);
    default:
      return validateText(field, value);
  }
}

/** Validates a whole submission. Returns { fieldId: message } for invalid answers. */
export function validateAnswers(fields, answers) {
  const errors = {};
  for (const field of fields) {
    const message = validateAnswer(field, answers[field.id]);
    if (message) errors[field.id] = message;
  }
  return errors;
}
