import express, { type Express } from 'express';
import { healthRouter } from './modules/health/health.controller';

const { version } = require('../package.json') as { version: string };

export function createApp(): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));
  app.use('/api', healthRouter(version));

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not Found' });
  });

  return app;
}
