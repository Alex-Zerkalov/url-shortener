import { z } from 'zod';

const origin = z
  .url({ protocol: /^https?$/ })
  .refine((value) => new URL(value).pathname === '/', 'must not contain a path')
  .transform((value) => new URL(value).origin);

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    CLIENT_ORIGIN: origin,
    PUBLIC_URL: origin,
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }).optional(),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
  })
  .refine((env) => env.NODE_ENV !== 'production' || Boolean(env.DATABASE_URL), {
    path: ['DATABASE_URL'],
    message: 'Required in production',
  });

export function parseEnv(source) {
  // Порожній рядок у .env означає, що змінну не задано.
  const filled = Object.fromEntries(Object.entries(source).filter(([, value]) => value !== ''));
  const result = schema.safeParse(filled);

  if (!result.success) {
    const details = result.error.issues.map(({ path, message }) => `${path.join('.')}: ${message}`);
    throw new Error(`Invalid environment variables:\n${details.join('\n')}`);
  }

  return Object.freeze({
    ...result.data,
    isProduction: result.data.NODE_ENV === 'production',
    isTest: result.data.NODE_ENV === 'test',
  });
}

export const env = parseEnv(process.env);
