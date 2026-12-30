import { PrismaPg } from '@prisma/adapter-pg';
import { developmentDatabase, readDevelopmentDatabaseUrl } from './database-url.ts';
import { PrismaClient } from './generated/client.ts';

const expectedTables = [
  'users',
  'sessions',
  'password_reset_tokens',
  'email_change_tokens',
  'applications',
  'application_status_history',
  'interviews',
  'skills',
  'career_goals',
  'documents',
  'notifications',
  'document_purge_jobs',
];

async function verifyDatabase() {
  const connectionString = readDevelopmentDatabaseUrl();
  if (!connectionString) throw new Error('Database configuration is absent.');

  const client = new PrismaClient({
    adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 5000 }),
  });

  try {
    const [identity] = await client.$queryRaw<{ database: string; role: string }[]>`
      SELECT current_database() AS database, current_user AS role
    `;
    if (identity?.database !== developmentDatabase || identity.role !== developmentDatabase) {
      throw new Error('Unexpected database identity.');
    }

    const tables = await client.$queryRaw<{ tablename: string }[]>`
      SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname = 'public'
    `;
    const actual = new Set(tables.map(({ tablename }) => tablename));
    if (!expectedTables.every((table) => actual.has(table))) {
      throw new Error('Database is reachable but the baseline tables are missing.');
    }

    console.info(
      `Verified local CareerFlow database and ${expectedTables.length} baseline tables.`,
    );
  } finally {
    await client.$disconnect();
  }
}

verifyDatabase().catch((error: unknown) => {
  const safeMessages = new Set([
    'Database configuration is absent.',
    'DATABASE_URL must be a valid PostgreSQL connection URL.',
    'DATABASE_URL must target the dedicated local CareerFlow development database.',
    'Unexpected database identity.',
    'Database is reachable but the baseline tables are missing.',
  ]);
  const message = error instanceof Error ? error.message : '';
  console.error(
    safeMessages.has(message)
      ? message
      : 'Database verification failed. Check the local service, credentials, and migration status.',
  );
  process.exitCode = 1;
});
