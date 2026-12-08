import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase(uri = env.mongoUri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  // Build unique indexes before serving traffic: duplicate protection depends on them.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
}

export const disconnectDatabase = () => mongoose.disconnect();
