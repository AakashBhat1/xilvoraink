import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as z from 'zod';
import { demoDatabaseUrl } from './db/demoDatabase';

const emptyStringToUndefined = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const optionalNonEmptyString = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().min(1).optional(),
);

export const envSchema = z
  .object({
    NODE_ENV: z.preprocess(
      emptyStringToUndefined,
      z.enum(['development', 'test', 'production']).default('development'),
    ),
    // demo: own database, no email, no Turnstile, and visitors sign in with a button.
    SITE_MODE: z.preprocess(emptyStringToUndefined, z.enum(['live', 'demo']).default('live')),
    HOST: z.preprocess(
      emptyStringToUndefined,
      z.string().trim().min(1).default('127.0.0.1'),
    ),
    PORT: z.preprocess(
      emptyStringToUndefined,
      z.coerce.number().int().min(1).max(65535).default(8787),
    ),
    DATABASE_URL: z
      .string()
      .trim()
      .regex(
        /^postgres(ql)?:\/\//,
        'must be a postgres:// or postgresql:// URL',
      ),
    PUBLIC_ORIGIN: z.preprocess(
      emptyStringToUndefined,
      z
        .string()
        .trim()
        .url()
        .default('https://xilvoraink.ideasfreshly.store')
        .transform((origin) => origin.replace(/\/+$/, '')),
    ),
    SESSION_SECRET: z
      .string()
      .min(32, 'must be at least 32 characters')
      .refine(
        (value) => !/change-me|placeholder|example/i.test(value),
        'replace placeholder secret with >= 32 random chars',
      ),
    WEB_DIST_DIR: optionalNonEmptyString,
    UPLOADS_DIR: z.preprocess(
      emptyStringToUndefined,
      z.string().trim().min(1).default('./data/uploads'),
    ),
    EMAIL_MODE: z.preprocess(
      emptyStringToUndefined,
      z.enum(['outbox_sink', 'resend']).default('outbox_sink'),
    ),
    RESEND_API_KEY: optionalNonEmptyString,
    EMAIL_FROM: z.preprocess(
      emptyStringToUndefined,
      z
        .string()
        .trim()
        .email()
        .default('noreply@xilvoraink.ideasfreshly.store'),
    ),
    TURNSTILE_MODE: z.preprocess(
      emptyStringToUndefined,
      z.enum(['bypass_test', 'enforce']).default('bypass_test'),
    ),
    TURNSTILE_SECRET_KEY: optionalNonEmptyString,
    TURNSTILE_SITE_KEY: optionalNonEmptyString,
    STAFF_NOTIFY_EMAIL: z.preprocess(emptyStringToUndefined, z.string().trim().email().optional()),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production' && !data.PUBLIC_ORIGIN.startsWith('https://')) {
      ctx.addIssue({
        code: 'custom',
        path: ['PUBLIC_ORIGIN'],
        message: 'must use https in production, because sign-in cookies require it',
      });
    }

    if (data.EMAIL_MODE === 'resend') {
      if (!data.RESEND_API_KEY || data.RESEND_API_KEY.trim().length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['RESEND_API_KEY'],
          message: 'RESEND_API_KEY is required when EMAIL_MODE is "resend"',
        });
      }
      if (!data.EMAIL_FROM || data.EMAIL_FROM.trim().length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['EMAIL_FROM'],
          message: 'EMAIL_FROM is required when EMAIL_MODE is "resend"',
        });
      }
    }

    if (data.TURNSTILE_MODE === 'enforce') {
      for (const key of ['TURNSTILE_SECRET_KEY', 'TURNSTILE_SITE_KEY'] as const) {
        if (!data[key]) {
          ctx.addIssue({
            code: 'custom',
            path: [key],
            message: `${key} is required when TURNSTILE_MODE is "enforce"`,
          });
        }
      }
    }
  });

export type Env = z.infer<typeof envSchema>;

export function loadEnv(
  source: Readonly<Record<string, string | undefined>> = process.env,
): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => {
        const key = issue.path.length > 0 ? issue.path.map(String).join('.') : 'env';
        return `${key}: ${issue.message}`;
      })
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  const env = parsed.data;
  if (env.SITE_MODE === 'live') return env;
  return {
    ...env,
    DATABASE_URL: demoDatabaseUrl(env.DATABASE_URL),
    EMAIL_MODE: 'outbox_sink',
    TURNSTILE_MODE: 'bypass_test',
    STAFF_NOTIFY_EMAIL: undefined,
  };
}

export function resolveWebDistDir(
  configuredDir?: string,
  cwd: string = process.cwd(),
): string | undefined {
  if (configuredDir && configuredDir.trim().length > 0) {
    return path.resolve(cwd, configuredDir);
  }

  const moduleDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(cwd, './public'),
    path.resolve(cwd, '../web/dist'),
    path.resolve(cwd, './web/dist'),
    path.resolve(moduleDir, '../public'),
    path.resolve(moduleDir, '../../web/dist'),
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  return undefined;
}
