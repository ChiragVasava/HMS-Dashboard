export function validateEnvironment(env: Record<string, unknown>) {
  const secret = String(env.JWT_SECRET ?? '');
  if (secret.length < 32 || /replace-with|change-this|development-only/.test(secret)) {
    throw new Error('JWT_SECRET must be a random secret of at least 32 characters, without a placeholder');
  }
  if (!env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  const ttl = Number(env.JWT_TTL_SECONDS ?? 28800);
  const port = Number(env.PORT ?? 3001);
  if (!Number.isInteger(ttl) || ttl < 60 || ttl > 86400) throw new Error('JWT_TTL_SECONDS must be 60–86400');
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
  return { ...env, PORT: port, JWT_TTL_SECONDS: ttl };
}
