import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  apiErrorDetailSchema,
  apiErrorEnvelopeSchema,
  apiSuccessEnvelopeSchema,
  healthStatusSchema,
  paginationMetaSchema,
  readyStatusSchema,
} from '../index';
import type {
  ApiEnvelope,
  ApiErrorDetail,
  ApiErrorEnvelope,
  ApiSuccessEnvelope,
  HealthStatus,
  PaginationMeta,
  ReadyStatus,
} from '../index';

describe('apiEnvelopeSchema', () => {
  describe('paginationMetaSchema', () => {
    it('accepts valid pagination metadata including zero total', () => {
      const parsed: PaginationMeta = paginationMetaSchema.parse({
        page: 1,
        limit: 25,
        total: 0,
      });

      expect(parsed).toEqual({ page: 1, limit: 25, total: 0 });
    });

    it('rejects non-positive page or limit, negative total, and non-integers', () => {
      expect(paginationMetaSchema.safeParse({ page: 0, limit: 10, total: 5 }).success).toBe(false);
      expect(paginationMetaSchema.safeParse({ page: 1, limit: 0, total: 5 }).success).toBe(false);
      expect(paginationMetaSchema.safeParse({ page: 1, limit: 10, total: -1 }).success).toBe(false);
      expect(paginationMetaSchema.safeParse({ page: 1.5, limit: 10, total: 5 }).success).toBe(false);
      expect(paginationMetaSchema.safeParse({ page: '1', limit: 10, total: 5 }).success).toBe(false);
    });
  });

  describe('apiErrorDetailSchema', () => {
    it('accepts error details without field-level errors', () => {
      const parsed: ApiErrorDetail = apiErrorDetailSchema.parse({
        code: 'NOT_FOUND',
        message: 'Proposal was not found.',
      });

      expect(parsed).toEqual({
        code: 'NOT_FOUND',
        message: 'Proposal was not found.',
      });
    });

    it('accepts error details with field-level validation messages', () => {
      const parsed: ApiErrorDetail = apiErrorDetailSchema.parse({
        code: 'VALIDATION_ERROR',
        message: 'Submitted payload failed validation.',
        fields: {
          bookTitle: 'Enter the proposed book title.',
          officialEmail: 'Provide a valid institutional or official email.',
        },
      });

      expect(parsed.fields).toEqual({
        bookTitle: 'Enter the proposed book title.',
        officialEmail: 'Provide a valid institutional or official email.',
      });
    });

    it('rejects empty code, empty message, or non-string field map entries', () => {
      expect(apiErrorDetailSchema.safeParse({ code: '', message: 'Bad request' }).success).toBe(false);
      expect(apiErrorDetailSchema.safeParse({ code: 'BAD_REQUEST', message: '' }).success).toBe(false);
      expect(
        apiErrorDetailSchema.safeParse({
          code: 'VALIDATION_ERROR',
          message: 'Invalid fields',
          fields: { count: 42 },
        }).success,
      ).toBe(false);
    });
  });

  describe('apiSuccessEnvelopeSchema', () => {
    const proposalItemSchema = z.object({
      referenceId: z.string().min(1),
      category: z.enum(['book', 'journal', 'conference']),
    });

    it('validates a success envelope without pagination meta', () => {
      const schema = apiSuccessEnvelopeSchema(proposalItemSchema);
      const parsed: ApiSuccessEnvelope<{
        referenceId: string;
        category: 'book' | 'journal' | 'conference';
      }> = schema.parse({
        success: true,
        data: {
          referenceId: 'XLV-BK-2026-0001',
          category: 'book',
        },
      });

      const envelope: ApiEnvelope<{
        referenceId: string;
        category: 'book' | 'journal' | 'conference';
      }> = parsed;

      expect(envelope.success).toBe(true);
      expect(parsed.data.referenceId).toBe('XLV-BK-2026-0001');
      expect(parsed.meta).toBeUndefined();
    });

    it('validates a success envelope with pagination meta', () => {
      const schema = apiSuccessEnvelopeSchema(z.array(proposalItemSchema));
      const parsed = schema.parse({
        success: true,
        data: [{ referenceId: 'XLV-JN-2026-0002', category: 'journal' }],
        meta: { page: 2, limit: 10, total: 14 },
      });

      expect(parsed.success).toBe(true);
      expect(parsed.data).toHaveLength(1);
      expect(parsed.meta).toEqual({ page: 2, limit: 10, total: 14 });
    });

    it('rejects false success literal, invalid data payload, or malformed meta', () => {
      const schema = apiSuccessEnvelopeSchema(proposalItemSchema);

      expect(
        schema.safeParse({
          success: false,
          data: { referenceId: 'XLV-BK-1', category: 'book' },
        }).success,
      ).toBe(false);

      expect(
        schema.safeParse({
          success: true,
          data: { referenceId: '', category: 'invalid' },
        }).success,
      ).toBe(false);

      expect(
        schema.safeParse({
          success: true,
          data: { referenceId: 'XLV-BK-1', category: 'book' },
          meta: { page: 0, limit: 10, total: 1 },
        }).success,
      ).toBe(false);
    });
  });

  describe('apiErrorEnvelopeSchema', () => {
    it('validates an error envelope without fields', () => {
      const parsed: ApiErrorEnvelope = apiErrorEnvelopeSchema.parse({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication is required.',
        },
      });

      const envelope: ApiEnvelope<never> = parsed;
      expect(envelope.success).toBe(false);
      expect(parsed.error.code).toBe('UNAUTHORIZED');
    });

    it('validates an error envelope with fields', () => {
      const parsed: ApiErrorEnvelope = apiErrorEnvelopeSchema.parse({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'Fix highlighted fields.',
          fields: { proposedJournalTitle: 'Enter the proposed journal title.' },
        },
      });

      expect(parsed.error.fields).toEqual({
        proposedJournalTitle: 'Enter the proposed journal title.',
      });
    });

    it('rejects true success literal or missing/malformed error object', () => {
      expect(
        apiErrorEnvelopeSchema.safeParse({
          success: true,
          error: { code: 'ERR', message: 'Failed' },
        }).success,
      ).toBe(false);

      expect(apiErrorEnvelopeSchema.safeParse({ success: false }).success).toBe(false);
      expect(
        apiErrorEnvelopeSchema.safeParse({
          success: false,
          error: { code: '', message: '' },
        }).success,
      ).toBe(false);
    });
  });

  describe('healthStatusSchema and readyStatusSchema', () => {
    it('validates healthStatusSchema payloads and rejects malformed health objects', () => {
      const health: HealthStatus = healthStatusSchema.parse({
        status: 'ok',
        service: '@xilvoraink/server',
        timestamp: '2026-04-16T12:00:00.000Z',
      });

      expect(health.status).toBe('ok');
      expect(health.service).toBe('@xilvoraink/server');

      expect(
        healthStatusSchema.safeParse({
          status: 'degraded',
          service: '@xilvoraink/server',
          timestamp: '2026-04-16T12:00:00.000Z',
        }).success,
      ).toBe(false);

      expect(
        healthStatusSchema.safeParse({
          status: 'ok',
          service: '@xilvoraink/server',
        }).success,
      ).toBe(false);
    });

    it('validates readyStatusSchema payloads and rejects invalid readiness states', () => {
      const ready: ReadyStatus = readyStatusSchema.parse({
        status: 'ready',
        database: 'ok',
        migrationsApplied: 3,
        timestamp: '2026-04-16T12:00:00.000Z',
      });

      expect(ready).toEqual({
        status: 'ready',
        database: 'ok',
        migrationsApplied: 3,
        timestamp: '2026-04-16T12:00:00.000Z',
      });

      expect(
        readyStatusSchema.safeParse({
          status: 'ready',
          database: 'ok',
          migrationsApplied: 0,
          timestamp: '2026-04-16T12:00:00.000Z',
        }).success,
      ).toBe(true);

      expect(
        readyStatusSchema.safeParse({
          status: 'starting',
          database: 'ok',
          migrationsApplied: 1,
          timestamp: '2026-04-16T12:00:00.000Z',
        }).success,
      ).toBe(false);

      expect(
        readyStatusSchema.safeParse({
          status: 'ready',
          database: 'down',
          migrationsApplied: 1,
          timestamp: '2026-04-16T12:00:00.000Z',
        }).success,
      ).toBe(false);

      expect(
        readyStatusSchema.safeParse({
          status: 'ready',
          database: 'ok',
          migrationsApplied: -1,
          timestamp: '2026-04-16T12:00:00.000Z',
        }).success,
      ).toBe(false);

      expect(
        readyStatusSchema.safeParse({
          status: 'ready',
          database: 'ok',
          migrationsApplied: 1.25,
          timestamp: '2026-04-16T12:00:00.000Z',
        }).success,
      ).toBe(false);
    });
  });
});
