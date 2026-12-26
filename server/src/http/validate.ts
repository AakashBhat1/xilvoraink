import { zValidator } from '@hono/zod-validator';
import type { ValidationTargets } from 'hono';
import type * as z from 'zod';
import { fail } from './envelope';

interface ZodLikeIssue {
  readonly path: readonly PropertyKey[];
  readonly message: string;
  readonly keys?: readonly string[];
}

export function formatValidationIssues(
  issues: readonly ZodLikeIssue[],
  fallbackKey: string,
): Record<string, string> {
  const fields: Record<string, string> = {};

  for (const issue of issues) {
    let fieldKey: string;
    if (issue.path.length > 0) {
      fieldKey = issue.path.map(String).join('.');
    } else if (Array.isArray(issue.keys) && issue.keys.length > 0) {
      fieldKey = issue.keys.join(',');
    } else {
      fieldKey = fallbackKey;
    }

    if (!(fieldKey in fields)) {
      fields[fieldKey] = issue.message;
    }
  }

  return fields;
}

export function validateRequest<
  Target extends keyof ValidationTargets,
  Schema extends z.ZodType,
>(target: Target, schema: Schema) {
  return zValidator(target, schema, (result, c) => {
    if (!result.success) {
      const fields = formatValidationIssues(
        result.error.issues as readonly ZodLikeIssue[],
        String(target),
      );
      return fail(
        c,
        400,
        'VALIDATION_ERROR',
        'Request validation failed.',
        fields,
      );
    }
    return undefined;
  });
}
