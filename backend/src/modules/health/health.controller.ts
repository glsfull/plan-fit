import { Router } from 'express';

export interface HealthStatus {
  status: 'ok';
  service: string;
  version: string;
  uptimeSeconds: number;
}

export function buildHealthStatus(version: string, uptimeSeconds: number): HealthStatus {
  return {
    status: 'ok',
    service: 'plan-fit-backend',
    version,
    uptimeSeconds: Math.floor(uptimeSeconds),
  };
}

export function healthRouter(version: string): Router {
  const router = Router();
  router.get('/health', (_req, res) => {
    res.json(buildHealthStatus(version, process.uptime()));
  });
  return router;
}
