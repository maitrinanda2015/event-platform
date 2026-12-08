import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

// Organizations and admins use separate cookies, so one login never acts as the other.
const COOKIE_NAMES = { organization: 'org_session', admin: 'admin_session' };

// httpOnly keeps the token away from page scripts. sameSite=lax stops other sites
// from sending it along with POST, PUT, PATCH or DELETE requests (CSRF).
const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.isProduction,
  path: '/',
};

export function startSession(res, role, accountId) {
  const token = jwt.sign({ role }, env.jwtSecret, { subject: String(accountId), expiresIn: '7d' });
  res.cookie(COOKIE_NAMES[role], token, { ...cookieOptions, maxAge: SEVEN_DAYS_MS });
}

export function endSession(res, role) {
  res.clearCookie(COOKIE_NAMES[role], cookieOptions);
}

/** Returns the signed-in account id for the role, or null. */
export function readSession(req, role) {
  try {
    const payload = jwt.verify(req.cookies[COOKIE_NAMES[role]], env.jwtSecret, { algorithms: ['HS256'] });
    return payload.role === role ? payload.sub : null;
  } catch {
    return null;
  }
}
