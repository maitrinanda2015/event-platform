import mongoose from 'mongoose';

const { Schema } = mongoose;

// The label and type are copied from the form at submission time, so old answers
// still make sense after the organizer edits or removes a field.
const answerSchema = new Schema(
  {
    fieldId: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, required: true },
    value: { type: Schema.Types.Mixed, default: '' }, // string, number, string[] or { name, storedAs, mimeType }
  },
  { _id: false },
);

const registrationSchema = new Schema(
  {
    registrationId: { type: String, required: true, unique: true },
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    // Copied from the event so organization-wide queries need no join.
    organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    ticket: {
      id: { type: Schema.Types.ObjectId, required: true },
      name: { type: String, required: true },
    },
    // Copied out of `answers` for search and for the unique index below.
    participant: {
      name: { type: String, required: true },
      email: { type: String, required: true, lowercase: true },
      phone: { type: String, default: '' },
    },
    answers: { type: [answerSchema], default: [] },
    emailStatus: { type: String, enum: ['pending', 'sent', 'saved', 'failed'], default: 'pending' },
  },
  { timestamps: true },
);

// One registration per email address per event, enforced by the database.
registrationSchema.index({ event: 1, 'participant.email': 1 }, { unique: true });
registrationSchema.index({ event: 1, createdAt: -1 });
registrationSchema.index({ organization: 1, createdAt: -1 });

export const Registration = mongoose.model('Registration', registrationSchema);
