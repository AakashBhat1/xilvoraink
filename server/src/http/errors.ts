import type { ErrorStatusCode } from './envelope';

export interface AppErrorOptions {
  status: ErrorStatusCode;
  code: string;
  message: string;
  fields?: Record<string, string>;
  cause?: unknown;
}

export class AppError extends Error {
  public readonly status: ErrorStatusCode;
  public readonly code: string;
  public readonly fields?: Record<string, string>;

  public constructor(options: AppErrorOptions) {
    super(options.message, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = 'AppError';
    this.status = options.status;
    this.code = options.code;
    this.fields = options.fields;
  }

  public static badRequest(
    message = 'Bad request.',
    code = 'BAD_REQUEST',
    fields?: Record<string, string>,
  ): AppError {
    return new AppError({ status: 400, code, message, fields });
  }

  public static unauthorized(
    message = 'Authentication required.',
    code = 'UNAUTHORIZED',
  ): AppError {
    return new AppError({ status: 401, code, message });
  }

  public static forbidden(
    message = 'Access denied.',
    code = 'FORBIDDEN',
  ): AppError {
    return new AppError({ status: 403, code, message });
  }

  public static notFound(
    message = 'Resource not found.',
    code = 'NOT_FOUND',
  ): AppError {
    return new AppError({ status: 404, code, message });
  }

  public static conflict(
    message = 'Resource state conflict.',
    code = 'CONFLICT',
    fields?: Record<string, string>,
  ): AppError {
    return new AppError({ status: 409, code, message, fields });
  }

  public static payloadTooLarge(
    message = 'Request payload too large.',
    code = 'PAYLOAD_TOO_LARGE',
  ): AppError {
    return new AppError({ status: 413, code, message });
  }

  public static unprocessable(
    message = 'Unprocessable entity.',
    code = 'UNPROCESSABLE_ENTITY',
    fields?: Record<string, string>,
  ): AppError {
    return new AppError({ status: 422, code, message, fields });
  }

  public static rateLimited(
    message = 'Too many requests.',
    code = 'RATE_LIMITED',
  ): AppError {
    return new AppError({ status: 429, code, message });
  }

  public static serviceUnavailable(
    message = 'Service temporarily unavailable.',
    code = 'SERVICE_UNAVAILABLE',
  ): AppError {
    return new AppError({ status: 503, code, message });
  }
}

export const badRequest = AppError.badRequest;
export const unauthorized = AppError.unauthorized;
export const forbidden = AppError.forbidden;
export const notFound = AppError.notFound;
export const conflict = AppError.conflict;
export const payloadTooLarge = AppError.payloadTooLarge;
export const unprocessable = AppError.unprocessable;
export const rateLimited = AppError.rateLimited;
export const serviceUnavailable = AppError.serviceUnavailable;
