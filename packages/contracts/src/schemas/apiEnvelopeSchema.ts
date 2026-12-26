import { z } from 'zod';

export const paginationMetaSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().min(0),
});

export const apiErrorDetailSchema = z.object({
  code: z.string().min(1),
  message: z.string().min(1),
  fields: z.record(z.string(), z.string()).optional(),
});

export const apiSuccessEnvelopeSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.literal(true),
    data: dataSchema,
    meta: paginationMetaSchema.optional(),
  });

export const apiErrorEnvelopeSchema = z.object({
  success: z.literal(false),
  error: apiErrorDetailSchema,
});

export const healthStatusSchema = z.object({
  status: z.literal('ok'),
  service: z.string(),
  timestamp: z.string(),
});

export const readyStatusSchema = z.object({
  status: z.literal('ready'),
  database: z.literal('ok'),
  migrationsApplied: z.number().int().min(0),
  timestamp: z.string(),
});
