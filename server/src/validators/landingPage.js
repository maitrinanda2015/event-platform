import { z } from 'zod';
import { CORNERS, FONTS, TEMPLATES } from '../../../shared/constants.js';
import { clientId, imagePath, optionalText, optionalUrl, requiredText } from './common.js';

const listOf = (shape, max = 50) =>
  z.object({ items: z.array(z.object(shape)).max(max, `Use at most ${max} items`).default([]) });

const textAndImage = z.object({ body: optionalText(5000), image: imagePath });

// What each kind of section may contain.
const contentSchemas = {
  about: textAndImage,
  text: textAndImage,
  highlights: listOf({ title: requiredText('Title', 120), text: optionalText(500) }, 24),
  schedule: listOf({
    time: requiredText('Time', 60),
    title: requiredText('Title', 160),
    description: optionalText(1000),
  }),
  speakers: listOf({
    name: requiredText('Name', 120),
    role: optionalText(160),
    bio: optionalText(1000),
    photo: imagePath,
  }),
  sponsors: listOf({ name: requiredText('Name', 120), logo: imagePath, url: optionalUrl }),
  venue: z.object({ address: optionalText(500), directions: optionalText(2000), image: imagePath }),
  faqs: listOf({ question: requiredText('Question', 300), answer: requiredText('Answer', 2000) }),
  contact: z.object({ text: optionalText(1000) }),
  gallery: listOf({ image: imagePath.refine(Boolean, 'Upload an image'), caption: optionalText(160) }, 24),
  video: z.object({
    url: optionalUrl.refine(
      (value) => !value || /^https:\/\/((www\.|m\.)?youtube\.com|youtu\.be|(www\.)?vimeo\.com)\//i.test(value),
      'Paste a YouTube or Vimeo link',
    ),
  }),
};

const sectionSchema = z.discriminatedUnion(
  'type',
  Object.entries(contentSchemas).map(([type, content]) =>
    z.object({ id: clientId, type: z.literal(type), title: optionalText(120), content }),
  ),
);

const color = z.string().regex(/^#[0-9a-f]{6}$/i, 'Choose a color');

export const landingPageSchema = z.object({
  template: z.enum(Object.keys(TEMPLATES)),
  theme: z.object({
    primary: color,
    background: color,
    text: color,
    font: z.enum(Object.keys(FONTS)),
    corners: z.enum(Object.keys(CORNERS)),
  }),
  hero: z.object({
    heading: optionalText(160),
    subheading: optionalText(400),
    buttonLabel: requiredText('Button label', 40),
    image: imagePath,
  }),
  sections: z
    .array(sectionSchema)
    .max(30, 'Use at most 30 sections')
    .refine((sections) => new Set(sections.map((section) => section.id)).size === sections.length, 'Section identifiers must be unique'),
});
