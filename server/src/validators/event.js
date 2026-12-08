import { z } from 'zod';
import { EVENT_CATEGORIES } from '../../../shared/constants.js';
import {
  dateTime, email, imagePath, optionalPhone, optionalText, optionalUrl, requiredText,
} from './common.js';

function isTimezone(value) {
  try {
    return Boolean(new Intl.DateTimeFormat('en', { timeZone: value }));
  } catch {
    return false;
  }
}

export const eventDetailsSchema = z
  .object({
    name: requiredText('Event name', 120),
    description: requiredText('Description', 5000),
    category: z.enum(EVENT_CATEGORIES, 'Choose a category'),
    startsAt: dateTime('Start time'),
    endsAt: dateTime('End time'),
    timezone: z.string().refine(isTimezone, 'Unknown time zone'),
    mode: z.enum(['offline', 'online'], 'Choose online or offline'),
    venue: optionalText(300),
    onlineUrl: optionalUrl,
    organizerName: requiredText('Organizer name', 120),
    organizerDetails: optionalText(1000),
    contactEmail: email,
    contactPhone: optionalPhone,
    banner: imagePath,
    logo: imagePath,
  })
  .refine((event) => event.endsAt > event.startsAt, {
    path: ['endsAt'],
    message: 'End time must be after the start time',
  })
  .refine((event) => event.mode === 'online' || event.venue, {
    path: ['venue'],
    message: 'Venue is required for an offline event',
  });

const seatCount = (label) =>
  z.number(`${label} is required`).int('Use a whole number').min(1, 'Must be at least 1').max(1_000_000, 'This number is too large');

export const ticketSettingsSchema = z
  .object({
    tickets: z
      .array(
        z.object({
          id: z.string().max(40).optional(), // Absent for a new ticket
          name: requiredText('Ticket name', 60),
          description: optionalText(200),
          quantity: seatCount('Quantity'),
        }),
      )
      .min(1, 'Add at least one ticket category')
      .max(20, 'Use at most 20 ticket categories'),
    maxRegistrations: seatCount('Limit').nullable(),
    registrationOpensAt: dateTime('Opening date'),
    registrationClosesAt: dateTime('Closing date'),
  })
  .refine((settings) => settings.registrationClosesAt > settings.registrationOpensAt, {
    path: ['registrationClosesAt'],
    message: 'Closing date must be after the opening date',
  })
  .superRefine(({ tickets }, context) => {
    const names = tickets.map((ticket) => ticket.name.toLowerCase());
    names.forEach((name, index) => {
      if (names.indexOf(name) !== index) {
        context.addIssue({ code: 'custom', path: ['tickets', index, 'name'], message: 'Ticket names must be different' });
      }
    });
  });

export const statusSchema = z.object({
  action: z.enum(['publish', 'unpublish', 'close', 'reopen', 'cancel'], 'Unknown action'),
});

export const registrationFilterSchema = z.object({
  search: z.string().trim().max(100).default(''),
  ticket: z.string().regex(/^([0-9a-f]{24})?$/).default(''),
  from: z.union([z.literal(''), z.iso.datetime({ offset: true })]).default(''),
  to: z.union([z.literal(''), z.iso.datetime({ offset: true })]).default(''),
  page: z.coerce.number().int().min(1).default(1),
});
