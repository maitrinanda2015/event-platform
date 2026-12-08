import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const hasBytes = (buffer, bytes, offset = 0) => bytes.every((byte, i) => buffer[offset + i] === byte);

// Detect the type from the file's first bytes. The name and Content-Type come from the
// client and cannot be trusted. SVG is left out on purpose: it can contain scripts.
const FILE_TYPES = [
  { extension: 'png', mimeType: 'image/png', matches: (b) => hasBytes(b, [0x89, 0x50, 0x4e, 0x47]) },
  { extension: 'jpg', mimeType: 'image/jpeg', matches: (b) => hasBytes(b, [0xff, 0xd8, 0xff]) },
  { extension: 'gif', mimeType: 'image/gif', matches: (b) => hasBytes(b, [0x47, 0x49, 0x46, 0x38]) },
  {
    extension: 'webp',
    mimeType: 'image/webp',
    matches: (b) => hasBytes(b, [0x52, 0x49, 0x46, 0x46]) && hasBytes(b, [0x57, 0x45, 0x42, 0x50], 8),
  },
  { extension: 'pdf', mimeType: 'application/pdf', matches: (b) => hasBytes(b, [0x25, 0x50, 0x44, 0x46]) },
];

const detectType = (file) => FILE_TYPES.find((type) => type.matches(file.buffer));

async function write(directory, buffer, extension) {
  await mkdir(directory, { recursive: true });
  const fileName = `${randomUUID()}.${extension}`;
  await writeFile(path.join(directory, fileName), buffer);
  return fileName;
}

/** Stores a public image and returns the URL it is served from. */
export async function saveImage(file) {
  const type = detectType(file);
  if (!type?.mimeType.startsWith('image/')) throw new ApiError(400, 'Upload a PNG, JPG, WebP or GIF image');
  return `/uploads/${await write(env.publicUploadsDir, file.buffer, type.extension)}`;
}

export const isAcceptedFile = (file) => Boolean(detectType(file));

/** Stores a participant's file outside the public folder. Only the organizer can download it. */
export async function savePrivateFile(file) {
  const type = detectType(file);
  return {
    // Multer decodes names as latin1. Convert back so names in other scripts survive.
    name: Buffer.from(file.originalname, 'latin1').toString('utf8').slice(0, 200),
    storedAs: await write(env.privateUploadsDir, file.buffer, type.extension),
    mimeType: type.mimeType,
  };
}

export async function deletePrivateFiles(answers) {
  const stored = answers.filter((answer) => answer.type === 'file' && answer.value?.storedAs);
  await Promise.all(stored.map(({ value }) => rm(path.join(env.privateUploadsDir, value.storedAs), { force: true })));
}
