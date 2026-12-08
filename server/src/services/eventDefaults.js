// Starting content for a new event, so the organizer edits a working page instead of a blank one.
import { EMAIL_FIELD_ID, NAME_FIELD_ID } from '../../../shared/constants.js';

export const defaultLandingPage = (event) => ({
  hero: { heading: event.name, subheading: '', buttonLabel: 'Register now', image: '' },
  sections: [
    // Empty text falls back to the event description, venue and contact details.
    { id: 'about', type: 'about', title: 'About the event', content: { body: '', image: '' } },
    { id: 'schedule', type: 'schedule', title: 'Schedule', content: { items: [] } },
    ...(event.mode === 'offline'
      ? [{ id: 'venue', type: 'venue', title: 'Venue', content: { address: '', directions: '', image: '' } }]
      : []),
    { id: 'faqs', type: 'faqs', title: 'Questions and answers', content: { items: [] } },
    { id: 'contact', type: 'contact', title: 'Contact us', content: { text: '' } },
  ],
});

export const defaultFormFields = () => [
  { id: NAME_FIELD_ID, label: 'Full name', type: 'text', required: true },
  { id: EMAIL_FIELD_ID, label: 'Email', type: 'email', required: true },
  { id: 'phone', label: 'Phone', type: 'phone', required: true },
];

export const defaultTickets = () => [{ name: 'General', description: '', quantity: 100 }];
