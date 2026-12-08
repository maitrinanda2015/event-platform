import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const limiter = (minutes, limit, message) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => env.isTest,
    message: { message },
  });

export const loginLimiter = limiter(15, 20, 'Too many attempts. Try again in 15 minutes.');
// Generous, because a whole campus can share one IP address.
export const registrationLimiter = limiter(10, 100, 'Too many registrations from this network. Try again in a few minutes.');
export const lookupLimiter = limiter(10, 300, 'Too many requests. Try again in a few minutes.');
