import multer from 'multer';
import { MAX_FILE_FIELDS, MAX_FILE_MB } from '../../../shared/constants.js';

// Files stay in memory until services/storage.js has checked what they really are.
const memoryUpload = (files) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_MB * 1024 * 1024, files, fieldSize: 256 * 1024 },
  });

export const singleImage = (fieldName) => memoryUpload(1).single(fieldName);
export const registrationFiles = memoryUpload(MAX_FILE_FIELDS).any();
