import type { ApiEnvelope, PaginationMeta } from '@xilvoraink/contracts';

const API_BASE = '/api/v1';
const REQUEST_TIMEOUT_MS = 15_000;

/** The server refuses changes when this is not the account that is now signed in. */
const ACCOUNT_HEADER = 'X-Account-Id';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: Record<string, string>;

  constructor(status: number, code: string, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

/** The server did not answer in time. */
export class ApiTimeoutError extends Error {
  constructor() {
    super('The server took too long to answer.');
    this.name = 'ApiTimeoutError';
  }
}

export interface ApiResult<T> {
  data: T;
  meta?: PaginationMeta;
}

let shownAccountId: string | null = null;

/** Records whose account this tab is showing. */
export function setShownAccount(accountId: string | null): void {
  shownAccountId = accountId;
}

function isEnvelope(value: unknown): value is ApiEnvelope<unknown> {
  return typeof value === 'object' && value !== null && 'success' in value;
}

async function request<T>(path: string, init: RequestInit): Promise<ApiResult<T>> {
  const controller = new AbortController();
  const cancel = () => controller.abort(init.signal?.reason);
  if (init.signal?.aborted) cancel();
  init.signal?.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(() => controller.abort(new ApiTimeoutError()), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${API_BASE}${path}`, { ...init, signal: controller.signal });
    const isJson = response.headers.get('Content-Type')?.includes('application/json') ?? false;
    const body: unknown = isJson ? await response.json() : undefined;
    if (!isEnvelope(body)) {
      throw new ApiError(
        response.status,
        'INVALID_RESPONSE',
        'The server returned an unexpected response. Please try again.',
      );
    }
    if (!body.success) {
      const { code, message, fields } = body.error;
      throw new ApiError(response.status, code, message, fields);
    }
    return { data: body.data as T, meta: body.meta };
  } catch (error: unknown) {
    throw controller.signal.reason instanceof ApiTimeoutError ? controller.signal.reason : error;
  } finally {
    clearTimeout(timer);
    init.signal?.removeEventListener('abort', cancel);
  }
}

/** Reads from the API and unwraps its response envelope. Throws `ApiError` on any refusal. */
export async function apiGet<T>(
  path: string,
  params?: URLSearchParams,
  signal?: AbortSignal,
): Promise<ApiResult<T>> {
  const query = params?.toString();
  return request<T>(`${path}${query ? `?${query}` : ''}`, {
    headers: { Accept: 'application/json' },
    signal,
  });
}

export interface SendOptions {
  signal?: AbortSignal;
  /** The account the change is meant for, when it was decided earlier than now. */
  accountId?: string;
}

export async function apiSend<T>(
  method: 'POST' | 'PUT' | 'DELETE',
  path: string,
  body?: unknown,
  { signal, accountId = shownAccountId ?? undefined }: SendOptions = {},
): Promise<T> {
  const { data } = await request<T>(path, {
    method,
    signal,
    headers: {
      Accept: 'application/json',
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(accountId ? { [ACCOUNT_HEADER]: accountId } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return data;
}

/**
 * True when a change may or may not have been made: the answer was lost, or came from something
 * between us and the server.
 */
export function isOutcomeUnknown(error: unknown): boolean {
  return !(error instanceof ApiError) || error.status >= 500 || error.code === 'INVALID_RESPONSE';
}

/** A sentence for the visitor about any failed request. */
export function describeError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof ApiTimeoutError) return `${error.message} Please try again.`;
  return navigator.onLine
    ? 'We could not reach the server. Please try again.'
    : 'You are offline. Connect to the internet and try again.';
}
