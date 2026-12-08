import { z } from 'zod';
import { email, imagePath, optionalText, phone, requiredText } from './common.js';

const password = z
  .string('Password is required')
  .min(8, 'Use at least 8 characters')
  // bcrypt ignores everything after 72 bytes, so longer passwords would be misleading.
  .refine((value) => Buffer.byteLength(value) <= 72, 'Use at most 72 characters');

export const signupSchema = z.object({
  name: requiredText('Organization name', 120),
  email,
  phone,
  password,
  description: optionalText(1000),
});

export const loginSchema = z.object({
  email,
  password: z.string('Password is required').min(1, 'Password is required').max(200),
});

export const profileSchema = z.object({
  name: requiredText('Organization name', 120),
  phone,
  description: optionalText(1000),
  logo: imagePath,
});
