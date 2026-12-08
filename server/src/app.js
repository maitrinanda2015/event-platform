import { existsSync } from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { apiRoutes } from './routes/index.js';

export function createApp() {
  const app = express();

  // Hosts such as Render put one proxy in front. Without this every visitor shares one IP for rate limiting.
  if (env.isProduction) app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          'img-src': ["'self'", 'data:', 'blob:'],
          'frame-src': ['https://www.youtube-nocookie.com', 'https://player.vimeo.com'],
          // Otherwise a local production build on plain http would load nothing.
          'upgrade-insecure-requests': env.clientUrl.startsWith('https') ? [] : null,
        },
      },
      // YouTube refuses to play embeds that arrive without a referrer.
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    }),
  );
  app.use(express.json({ limit: '512kb' }));
  app.use(cookieParser());

  app.use('/uploads', express.static(env.publicUploadsDir, { maxAge: '30d', immutable: true, index: false }), notFound);
  app.use('/api', apiRoutes, notFound);

  // In production the API also serves the built React app, so there is one site to deploy and no CORS.
  if (existsSync(env.clientDist)) {
    app.use(express.static(env.clientDist));
    app.get('/{*path}', (req, res) => res.sendFile(path.join(env.clientDist, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
