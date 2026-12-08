import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';

try {
  await connectDatabase();
} catch (error) {
  console.error(`Could not connect to MongoDB. Is it running, and is MONGODB_URI correct?\n${error.message}`);
  process.exit(1);
}

createApp().listen(env.port, () => console.log(`API ready on http://localhost:${env.port}`));
