// Every handler here runs after loadOwnEvent, so req.event belongs to the signed-in organization.
import path from 'node:path';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { parseOrThrow } from '../middleware/validate.js';
import { Registration } from '../models/Registration.js';
import { countByDay, exportParticipants, listParticipants } from '../services/participants.js';
import { serializeRegistration, serializeRegistrationRow } from '../services/serializers.js';
import { ApiError } from '../utils/ApiError.js';
import { registrationFilterSchema } from '../validators/event.js';

async function findRegistration({ params, event }) {
  const registration =
    mongoose.isValidObjectId(params.id) && (await Registration.findOne({ _id: params.id, event: event._id }));
  if (!registration) throw new ApiError(404, 'Registration not found');
  return registration;
}

export async function list(req, res) {
  const result = await listParticipants(req.event, parseOrThrow(registrationFilterSchema, req.query));
  res.json({ ...result, items: result.items.map(serializeRegistrationRow) });
}

export async function getOne(req, res) {
  res.json({ registration: serializeRegistration(await findRegistration(req)) });
}

export async function exportCsv(req, res) {
  const csv = await exportParticipants(req.event, parseOrThrow(registrationFilterSchema, req.query));
  res.attachment(`${req.event.slug}-participants.csv`).type('text/csv').send(csv);
}

export async function downloadFile(req, res) {
  const { answers } = await findRegistration(req);
  const answer = answers.find(({ fieldId, type }) => fieldId === req.params.fieldId && type === 'file');
  if (!answer?.value?.storedAs) throw new ApiError(404, 'File not found');
  // Sent as a download, so an uploaded file never opens as a page on our own domain.
  res.download(path.join(env.privateUploadsDir, answer.value.storedAs), answer.value.name);
}

export async function getDailyCounts(req, res) {
  res.json({ days: await countByDay(req.event) });
}
