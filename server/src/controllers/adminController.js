import mongoose from 'mongoose';
import { Admin } from '../models/Admin.js';
import { Event } from '../models/Event.js';
import { Organization } from '../models/Organization.js';
import { Registration } from '../models/Registration.js';
import { serializeEventSummary, serializeOrganization } from '../services/serializers.js';
import { ApiError } from '../utils/ApiError.js';
import { checkPassword } from '../utils/passwords.js';
import { endSession, startSession } from '../utils/tokens.js';

export async function login(req, res) {
  const admin = await Admin.findOne({ email: req.body.email }).select('+passwordHash');
  const passwordMatches = await checkPassword(req.body.password, admin?.passwordHash);
  if (!admin || !passwordMatches) throw new ApiError(401, 'Email or password is incorrect');
  startSession(res, 'admin', admin._id);
  res.json({ admin: { email: admin.email } });
}

export function logout(req, res) {
  endSession(res, 'admin');
  res.status(204).end();
}

export function getProfile(req, res) {
  res.json({ admin: { email: req.admin.email } });
}

export async function getOverview(req, res) {
  const [organizations, events, registrations] = await Promise.all([
    Organization.countDocuments(),
    Event.countDocuments(),
    Registration.countDocuments(),
  ]);
  res.json({ totals: { organizations, events, registrations } });
}

export async function listOrganizations(req, res) {
  const [organizations, counts] = await Promise.all([
    Organization.find().sort({ createdAt: -1 }),
    Event.aggregate([
      { $group: { _id: '$organization', events: { $sum: 1 }, registrations: { $sum: '$registeredCount' } } },
    ]),
  ]);
  const countsById = new Map(counts.map((count) => [String(count._id), count]));
  res.json({
    organizations: organizations.map((organization) => ({
      ...serializeOrganization(organization),
      isActive: organization.isActive,
      createdAt: organization.createdAt,
      events: countsById.get(organization.id)?.events ?? 0,
      registrations: countsById.get(organization.id)?.registrations ?? 0,
    })),
  });
}

export async function listEvents(req, res) {
  const events = await Event.find()
    .select('-landingPage -formFields -description')
    .sort({ createdAt: -1 })
    .populate('organization', 'name');
  res.json({
    events: events.map((event) => ({
      ...serializeEventSummary(event),
      takedownReason: event.takedownReason,
      organization: event.organization?.name ?? '',
    })),
  });
}

async function updateById(Model, id, update) {
  const document = mongoose.isValidObjectId(id) && (await Model.findByIdAndUpdate(id, update, { new: true }));
  if (!document) throw new ApiError(404, `${Model.modelName} not found`);
}

export async function setOrganizationStatus(req, res) {
  await updateById(Organization, req.params.id, { isActive: req.body.isActive });
  res.status(204).end();
}

export async function setEventTakedown(req, res) {
  const { takenDown, reason } = req.body;
  await updateById(Event, req.params.id, {
    takenDownAt: takenDown ? new Date() : null,
    takedownReason: takenDown ? reason : '',
  });
  res.status(204).end();
}
