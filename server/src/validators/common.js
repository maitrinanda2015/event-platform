import { z } from 'zod';
import { isValidEmail, isValidPhone } from '../../../shared/formValidation.js';

export const requiredText = (label, max = 200) =>
  z.string(`${label} is required`).trim().min(1, `${label} is required`).max(max, `Use at most ${max} characters`);

export const optionalText = (max = 200) =>
  z.string().trim().max(max, `Use at most ${max} characters`).default('');

export const email = z.string('Email is required').trim().toLowerCase().refine(isValidEmail, 'Enter a valid email address');

export const phone = z.string('Phone is required').trim().refine(isValidPhone, 'Enter a valid phone number, 7 to 15 digits');

export const optionalPhone = z.union([z.literal(''), phone]).default('');

// Only images uploaded through this app, never arbitrary URLs.
export const imagePath = z
  .string()
  .regex(/^(\/uploads\/[0-9a-f-]{36}\.(png|jpg|gif|webp))?$/, 'Upload the image again')
  .default('');

// Only http(s), so a stored link can never run as javascript:
export const optionalUrl = z
  .string()
  .trim()
  .max(500, 'This link is too long')
  .refine((value) => value === '' || (/^https?:\/\//i.test(value) && URL.canParse(value)), 'Enter a full link starting with https://')
  .default('');

export const dateTime = (label) =>
  z.iso.datetime({ offset: true, error: `${label} is required` }).transform((value) => new Date(value));

export const clientId = z.string().regex(/^[a-z][a-z0-9_]{0,39}$/i, 'Invalid identifier');
