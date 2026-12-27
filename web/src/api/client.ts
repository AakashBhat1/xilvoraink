import type { ApiEnvelope, PaginationMeta } from '@xilvoraink/contracts';

const API_BASE = '/api/v1';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export interface ApiResult<T> {
  data: T;
  meta?: PaginationMeta;
}

function isEnvelope(value: unknown): value is ApiEnvelope<unknown> {
  return typeof value === 'object' && value !== null && 'success' in value;
}

/** Calls the public API and unwraps its response envelope. Throws `ApiError` on any failure. */
export async function apiGet<T>(
  path: string,
  params?: URLSearchParams,
  signal?: AbortSignal,
): Promise<ApiResult<T>> {
  const query = params?.toString();
  const response = await fetch(`${API_BASE}${path}${query ? `?${query}` : ''}`, {
    headers: { Accept: 'application/json' },
    signal,
  });

  const isJson = response.headers.get('Content-Type')?.includes('application/json') ?? false;
  const body: unknown = isJson ? await response.json() : undefined;
  if (!isEnvelope(body)) {
    throw new ApiError(
      response.status,
      'INVALID_RESPONSE',
      'The catalogue service returned an unexpected response.',
    );
  }
  if (!body.success) {
    throw new ApiError(response.status, body.error.code, body.error.message);
  }
  return { data: body.data as T, meta: body.meta };
}
