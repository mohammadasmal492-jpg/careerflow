export function sanitizeReturnPath(
  candidate: string | null | undefined,
  fallback = '/workspace',
): string {
  if (!candidate) return fallback;
  const trimmed = candidate.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }
  if (
    trimmed === '/login' ||
    trimmed.startsWith('/login?') ||
    trimmed === '/register' ||
    trimmed.startsWith('/register?')
  ) {
    return fallback;
  }
  return trimmed;
}
