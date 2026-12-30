import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { defineConfig } from 'prisma/config';
import { readDevelopmentDatabaseUrl } from './prisma/database-url.ts';

if (existsSync('.env')) loadEnvFile('.env');

const isCloudOrProd =
  process.env.VERCEL === '1' ||
  process.env.RENDER === 'true' ||
  process.env.NODE_ENV === 'production';

const datasourceUrl = isCloudOrProd
  ? (process.env.DATABASE_URL ?? '')
  : (readDevelopmentDatabaseUrl() ?? '');

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: datasourceUrl },
});
