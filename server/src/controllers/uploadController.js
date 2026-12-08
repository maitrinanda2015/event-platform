import { saveImage } from '../services/storage.js';
import { ApiError } from '../utils/ApiError.js';

export async function uploadImage(req, res) {
  if (!req.file) throw new ApiError(400, 'Choose an image to upload');
  res.status(201).json({ url: await saveImage(req.file) });
}
