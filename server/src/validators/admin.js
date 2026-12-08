import { z } from 'zod';
import { optionalText } from './common.js';

export const organizationStatusSchema = z.object({ isActive: z.boolean() });

export const takedownSchema = z
  .object({ takenDown: z.boolean(), reason: optionalText(300) })
  .refine((body) => !body.takenDown || body.reason, { path: ['reason'], message: 'Give the organizer a reason' });
