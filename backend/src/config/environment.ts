import { isIP } from 'node:net';

export function readEnvironment(env: NodeJS.ProcessEnv = process.env) {
  const host = env.HOST ?? '127.0.0.1';
  const portText = env.PORT ?? '5000';
  const port = Number(portText);

  if (isIP(host) === 0) {
    throw new Error('HOST must be an IP address.');
  }

  if (!/^\d{1,5}$/.test(portText) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer from 1 through 65535.');
  }

  return { host, port };
}
