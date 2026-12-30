import type { Health } from '../types/health.ts';

export function getHealth(): Health {
  return { application: 'CareerFlow', status: 'ok' };
}
