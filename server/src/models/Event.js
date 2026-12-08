import mongoose from 'mongoose';
import {
  CORNERS, EVENT_CATEGORIES, FIELD_TYPES, FONTS, SECTION_TYPES, TEMPLATES,
} from '../../../shared/constants.js';

const { Schema } = mongoose;

// Tickets live inside the event so one atomic update can check and take a seat from
// both the ticket category and the event limit (see services/seats.js).
const ticketSchema = new Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  quantity: { type: Number, required: true, min: 1 },
  registeredCount: { type: Number, default: 0, min: 0 },
});

const formFieldSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, enum: Object.keys(FIELD_TYPES), required: true },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: '' },
    options: { type: [String], default: [] },
    rules: {
      minLength: { type: Number, default: null },
      maxLength: { type: Number, default: null },
      min: { type: Number, default: null },
      max: { type: Number, default: null },
    },
  },
  { _id: false },
);

const sectionSchema = new Schema(
  {
    id: { type: String, required: true },
    type: { type: String, enum: Object.keys(SECTION_TYPES), required: true },
    title: { type: String, default: '' },
    // The shape depends on `type` and is validated in validators/landingPage.js.
    content: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false, minimize: false },
);

const landingPageSchema = new Schema(
  {
    template: { type: String, enum: Object.keys(TEMPLATES), default: 'classic' },
    theme: {
      primary: { type: String, default: '#0b5d51' },
      background: { type: String, default: '#ffffff' },
      text: { type: String, default: '#14211e' },
      font: { type: String, enum: Object.keys(FONTS), default: 'figtree' },
      corners: { type: String, enum: Object.keys(CORNERS), default: 'soft' },
    },
    hero: {
      heading: { type: String, default: '' },
      subheading: { type: String, default: '' },
      buttonLabel: { type: String, default: 'Register now' },
      image: { type: String, default: '' },
    },
    sections: { type: [sectionSchema], default: [] },
  },
  { _id: false },
);

const eventSchema = new Schema(
  {
    organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    slug: { type: String, required: true, unique: true },

    name: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, enum: EVENT_CATEGORIES, required: true },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    timezone: { type: String, required: true },
    mode: { type: String, enum: ['offline', 'online'], required: true },
    venue: { type: String, default: '' },
    onlineUrl: { type: String, default: '' }, // Sent to registered people only, never on the public page
    organizerName: { type: String, required: true },
    organizerDetails: { type: String, default: '' },
    contactEmail: { type: String, required: true },
    contactPhone: { type: String, default: '' },
    banner: { type: String, default: '' },
    logo: { type: String, default: '' },

    landingPage: { type: landingPageSchema, default: () => ({}) },
    formFields: { type: [formFieldSchema], default: [] },

    tickets: { type: [ticketSchema], default: [] },
    maxRegistrations: { type: Number, default: null }, // null: limited only by ticket quantities
    registeredCount: { type: Number, default: 0, min: 0 },
    seatRevision: { type: Number, default: 0 }, // Bumped on every seat or ticket change
    registrationOpensAt: { type: Date, required: true },
    registrationClosesAt: { type: Date, required: true },

    status: { type: String, enum: ['draft', 'published', 'cancelled'], default: 'draft' },
    registrationClosed: { type: Boolean, default: false }, // Closed by hand by the organizer
    firstPublishedAt: { type: Date, default: null },
    takenDownAt: { type: Date, default: null },
    takedownReason: { type: String, default: '' },
  },
  { timestamps: true },
);

eventSchema.index({ organization: 1, startsAt: -1 });

export const Event = mongoose.model('Event', eventSchema);
