import multer from 'multer';
import { MAX_FILE_MB } from '../../../shared/constants.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export function notFound(req, res, next) {
  next(new ApiError(404, 'Not found'));
}

// Express recognises error handlers by their four arguments, so `next` has to stay.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof ApiError) {
    return res.status(error.status).json({ message: error.message, fields: error.fields });
  }
  if (error instanceof multer.MulterError) {
    const message =
      error.code === 'LIMIT_FILE_SIZE' ? `Files must be ${MAX_FILE_MB} MB or smaller` : 'This upload was not accepted';
    return res.status(400).json({ message });
  }
  // Malformed JSON, an oversized body and similar client mistakes raised by Express itself.
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: 'The request could not be read' });
  }
  console.error(error);
  return res.status(500).json({ message: 'Something went wrong on our side. Please try again.' });
}
