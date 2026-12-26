import type { Context } from 'hono';

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessEnvelope<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  fields?: Record<string, string>;
}

export interface ApiErrorEnvelope {
  success: false;
  error: ApiErrorDetail;
}

export type ApiEnvelope<T> = ApiSuccessEnvelope<T> | ApiErrorEnvelope;

export type SuccessStatusCode = 200 | 201 | 202;

export type ErrorStatusCode =
  | 400
  | 401
  | 403
  | 404
  | 405
  | 409
  | 413
  | 415
  | 422
  | 429
  | 500
  | 502
  | 503
  | 504;

export function buildOkPayload<T>(
  data: T,
  meta?: PaginationMeta,
): ApiSuccessEnvelope<T> {
  return {
    success: true,
    data,
    ...(meta ? { meta } : {}),
  };
}

export function buildFailPayload(
  code: string,
  message: string,
  fields?: Record<string, string>,
): ApiErrorEnvelope {
  return {
    success: false,
    error: {
      code,
      message,
      ...(fields && Object.keys(fields).length > 0 ? { fields } : {}),
    },
  };
}

export function ok<T>(
  c: Context,
  data: T,
  status: SuccessStatusCode = 200,
  meta?: PaginationMeta,
): Response {
  return c.json(buildOkPayload(data, meta), status);
}

export function fail(
  c: Context,
  status: ErrorStatusCode,
  code: string,
  message: string,
  fields?: Record<string, string>,
): Response {
  if ((status as number) < 400) {
    throw new RangeError(
      `Error envelope requires HTTP status >= 400, received ${String(status)}`,
    );
  }
  return c.json(buildFailPayload(code, message, fields), status);
}
