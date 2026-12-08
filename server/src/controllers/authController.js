import { Organization } from '../models/Organization.js';
import { serializeOrganization } from '../services/serializers.js';
import { saveImage } from '../services/storage.js';
import { ApiError, invalidFields } from '../utils/ApiError.js';
import { checkPassword, hashPassword } from '../utils/passwords.js';
import { endSession, startSession } from '../utils/tokens.js';

const emailTaken = () => invalidFields({ email: 'An organization with this email already exists' });

export async function signup(req, res) {
  const { password, ...details } = req.body;
  if (await Organization.exists({ email: details.email })) throw emailTaken();

  const logo = req.file ? await saveImage(req.file) : '';
  const passwordHash = await hashPassword(password);
  let organization;
  try {
    organization = await Organization.create({ ...details, logo, passwordHash });
  } catch (error) {
    throw error.code === 11000 ? emailTaken() : error;
  }
  startSession(res, 'organization', organization._id);
  res.status(201).json({ organization: serializeOrganization(organization) });
}

export async function login(req, res) {
  const organization = await Organization.findOne({ email: req.body.email }).select('+passwordHash');
  const passwordMatches = await checkPassword(req.body.password, organization?.passwordHash);
  if (!organization || !passwordMatches) throw new ApiError(401, 'Email or password is incorrect');
  if (!organization.isActive) {
    throw new ApiError(403, 'This organization has been deactivated. Contact the platform administrator.');
  }
  startSession(res, 'organization', organization._id);
  res.json({ organization: serializeOrganization(organization) });
}

export function logout(req, res) {
  endSession(res, 'organization');
  res.status(204).end();
}

export function getProfile(req, res) {
  res.json({ organization: serializeOrganization(req.organization) });
}

export async function updateProfile(req, res) {
  req.organization.set(req.body);
  await req.organization.save();
  res.json({ organization: serializeOrganization(req.organization) });
}
