export const developmentDatabase = 'careerflow_dev';

export function readDevelopmentDatabaseUrl(value = process.env.DATABASE_URL) {
  if (!value) return undefined;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL.');
  }

  if (
    url.protocol !== 'postgresql:' ||
    url.hostname !== '127.0.0.1' ||
    url.pathname !== `/${developmentDatabase}` ||
    url.username !== developmentDatabase ||
    !url.password ||
    url.password === 'REPLACE_WITH_URL_ENCODED_PASSWORD' ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      'DATABASE_URL must target the dedicated local CareerFlow development database.',
    );
  }

  return value;
}
