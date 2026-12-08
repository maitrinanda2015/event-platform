// Values the browser and the API must agree on.

export const EVENT_CATEGORIES = [
  'Conference', 'Workshop', 'Hackathon', 'College fest', 'Meetup',
  'Webinar', 'Concert', 'Sports', 'Exhibition', 'Other',
];

export const FIELD_TYPES = {
  text: 'Short text',
  textarea: 'Long text',
  email: 'Email',
  phone: 'Phone',
  number: 'Number',
  dropdown: 'Dropdown',
  radio: 'Radio buttons',
  checkbox: 'Checkboxes',
  date: 'Date',
  file: 'File upload',
};

export const CHOICE_TYPES = ['dropdown', 'radio', 'checkbox'];
export const LENGTH_RULE_TYPES = ['text', 'textarea'];

// Every form keeps these two fields: without them we could not send the
// confirmation email, stop duplicates, or search participants by name.
export const NAME_FIELD_ID = 'full_name';
export const EMAIL_FIELD_ID = 'email';
export const LOCKED_FIELD_IDS = [NAME_FIELD_ID, EMAIL_FIELD_ID];

export const SECTION_TYPES = {
  about: 'About the event',
  highlights: 'Highlights',
  schedule: 'Event schedule',
  speakers: 'Speakers / guests',
  sponsors: 'Sponsors',
  venue: 'Venue details',
  faqs: 'FAQs',
  contact: 'Contact information',
  gallery: 'Photo gallery',
  video: 'Promotional video',
  text: 'Custom text',
};

export const TEMPLATES = {
  classic: 'Classic',
  split: 'Split',
  poster: 'Poster',
};

export const FONTS = {
  figtree: 'Figtree',
  bricolage: 'Bricolage Grotesque',
  lora: 'Lora',
  space: 'Space Grotesk',
  nunito: 'Nunito',
};

export const CORNERS = { square: 'Square', soft: 'Soft', round: 'Round' };

export const MAX_FILE_MB = 5;
export const MAX_FILE_FIELDS = 3;
