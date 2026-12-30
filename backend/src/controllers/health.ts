import type { RequestHandler } from 'express';
import { getHealth } from '../services/health.ts';

export const healthController: RequestHandler = (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ data: getHealth() });
};
