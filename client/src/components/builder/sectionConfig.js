// Describes the editor for each section type. Adding a section type means adding an entry here,
// a component in components/landing/sections.jsx and a schema in the API's validators/landingPage.js.
import { SECTION_TYPES } from '@shared/constants';
import { newId } from '@/lib/format';

const text = (name, label, options) => ({ name, label, kind: 'text', ...options });
const longText = (name, label, options) => ({ name, label, kind: 'longText', ...options });
const image = (name, label) => ({ name, label, kind: 'image' });

/** `fields` are edited once; `item` sections hold a list of entries with the given fields. */
export const SECTION_EDITORS = {
  about: {
    fields: [longText('body', 'Text', { placeholder: 'Leave empty to show the event description' }), image('image', 'Image')],
  },
  text: { fields: [longText('body', 'Text'), image('image', 'Image')] },
  venue: {
    fields: [
      longText('address', 'Address', { rows: 2, placeholder: 'Leave empty to show the event venue' }),
      longText('directions', 'How to get there'),
      image('image', 'Map or photo'),
    ],
  },
  contact: {
    fields: [longText('text', 'Text', { placeholder: 'Your contact email and phone appear below this text' })],
  },
  video: { fields: [text('url', 'YouTube or Vimeo link', { placeholder: 'https://www.youtube.com/watch?v=' })] },
  highlights: {
    item: 'highlight',
    fields: [text('title', 'Title', { required: true }), longText('text', 'Text', { rows: 2 })],
  },
  schedule: {
    item: 'session',
    fields: [
      text('time', 'Time', { required: true, placeholder: '10:00 am' }),
      text('title', 'Title', { required: true }),
      longText('description', 'Details', { rows: 2 }),
    ],
  },
  speakers: {
    item: 'speaker',
    fields: [text('name', 'Name', { required: true }), text('role', 'Role or company'), longText('bio', 'Short bio', { rows: 2 }), image('photo', 'Photo')],
  },
  sponsors: {
    item: 'sponsor',
    fields: [text('name', 'Name', { required: true }), text('url', 'Website', { placeholder: 'https://' }), image('logo', 'Logo')],
  },
  faqs: {
    item: 'question',
    fields: [text('question', 'Question', { required: true }), longText('answer', 'Answer', { rows: 2, required: true })],
  },
  gallery: { item: 'photo', fields: [image('image', 'Photo'), text('caption', 'Caption')] },
};

export const emptyValues = (fields) => Object.fromEntries(fields.map(({ name }) => [name, '']));

export function createSection(type) {
  const { item, fields } = SECTION_EDITORS[type];
  return { id: newId(), type, title: SECTION_TYPES[type], content: item ? { items: [] } : emptyValues(fields) };
}

export function validateLandingPage({ hero, sections }) {
  const errors = {};
  if (!hero.buttonLabel.trim()) errors['hero.buttonLabel'] = 'Button label is required';

  sections.forEach(({ type, content }, sectionIndex) => {
    const { item, fields } = SECTION_EDITORS[type];
    if (!item) return;
    content.items.forEach((entry, itemIndex) => {
      const path = `sections.${sectionIndex}.content.items.${itemIndex}`;
      for (const { name, label, required } of fields) {
        if (required && !entry[name].trim()) errors[`${path}.${name}`] = `${label} is required`;
      }
      if (type === 'gallery' && !entry.image) errors[`${path}.image`] = 'Upload an image';
    });
  });
  return errors;
}
