import mongoose from 'mongoose';
import { Admin } from '../models/Admin.js';
import { Event } from '../models/Event.js';
import { Organization } from '../models/Organization.js';
import { ApiError } from '../utils/ApiError.js';
import { readSession } from '../utils/tokens.js';

export async function requireOrganization(req, res, next) {
  const id = readSession(req, 'organization');
  // Loaded on every request so a deactivated organization loses access immediately.
  const organization = id && (await Organization.findById(id));
  if (!organization) throw new ApiError(401, 'Please log in to continue');
  if (!organization.isActive) throw new ApiError(401, 'This organization has been deactivated');
  req.organization = organization;
  next();
}

export async function requireAdmin(req, res, next) {
  const id = readSession(req, 'admin');
  const admin = id && (await Admin.findById(id));
  if (!admin) throw new ApiError(401, 'Please log in as an administrator');
  req.admin = admin;
  next();
}

/**
 * Loads :eventId only if it belongs to the signed-in organization. Every event route
 * goes through here. Someone else's event gives 404, so its existence is not revealed.
 */
export async function loadOwnEvent(req, res, next) {
  const { eventId } = req.params;
  const event =
    mongoose.isValidObjectId(eventId) &&
    (await Event.findOne({ _id: eventId, organization: req.organization._id }));
  if (!event) throw new ApiError(404, 'Event not found');
  req.event = event;
  next();
}
