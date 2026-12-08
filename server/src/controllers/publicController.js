import { parseOrThrow } from '../middleware/validate.js';
import { Registration } from '../models/Registration.js';
import { findPublicEvent, registerParticipant } from '../services/registrations.js';
import { serializeConfirmation, serializePublicEvent } from '../services/serializers.js';
import { ApiError } from '../utils/ApiError.js';
import { submissionSchema } from '../validators/registration.js';

export async function getEvent(req, res) {
  res.json({ event: serializePublicEvent(await findPublicEvent(req.params.slug)) });
}

export async function register(req, res) {
  const submission = parseOrThrow(submissionSchema, req.body);
  const registration = await registerParticipant(req.params.slug, { ...submission, files: req.files ?? [] });
  res.status(201).json({ registrationId: registration.registrationId });
}

export async function getConfirmation(req, res) {
  const { slug, registrationId } = req.params;
  const registration = await Registration.findOne({ registrationId }).select('-answers').populate('event');
  if (!registration?.event || registration.event.slug !== slug) throw new ApiError(404, 'Registration not found');
  res.json(serializeConfirmation(registration));
}
