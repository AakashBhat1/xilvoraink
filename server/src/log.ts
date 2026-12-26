export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export type LogContext = Readonly<Record<string, unknown>>;

export interface WritableLogSink {
  write(chunk: string): boolean | void;
}

export interface Logger {
  debug(message: string, context?: LogContext): void;
  info(message: string, context?: LogContext): void;
  warn(message: string, context?: LogContext): void;
  error(message: string, context?: LogContext): void;
}

const SENSITIVE_KEY_PATTERN =
  /password|secret|token|cookie|authorization|api[_-]?key/i;

export const REDACTED_VALUE = '[REDACTED]';

export function redactSensitive(
  value: unknown,
  seen: WeakSet<object> = new WeakSet<object>(),
): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === 'bigint') {
    return value.toString();
  }

  if (typeof value !== 'object') {
    return value;
  }

  if (seen.has(value)) {
    return '[Circular]';
  }
  seen.add(value);

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (value instanceof Error) {
    const serializedError: Record<string, unknown> = {
      name: value.name,
      message: value.message,
      stack: value.stack,
    };
    if ('cause' in value && value.cause !== undefined) {
      serializedError.cause = redactSensitive(value.cause, seen);
    }
    for (const [key, entryValue] of Object.entries(value)) {
      serializedError[key] = SENSITIVE_KEY_PATTERN.test(key)
        ? REDACTED_VALUE
        : redactSensitive(entryValue, seen);
    }
    return serializedError;
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactSensitive(item, seen));
  }

  const output: Record<string, unknown> = {};
  for (const [key, entryValue] of Object.entries(value)) {
    output[key] = SENSITIVE_KEY_PATTERN.test(key)
      ? REDACTED_VALUE
      : redactSensitive(entryValue, seen);
  }
  return output;
}

export interface CreateLoggerOptions {
  stdout?: WritableLogSink;
  stderr?: WritableLogSink;
  now?: () => Date;
}

export function createLogger(options: CreateLoggerOptions = {}): Logger {
  const stdout = options.stdout ?? process.stdout;
  const stderr = options.stderr ?? process.stderr;
  const now = options.now ?? (() => new Date());

  const emit = (
    sink: WritableLogSink,
    level: LogLevel,
    message: string,
    context: LogContext = {},
  ): void => {
    const redacted = redactSensitive(context) as Record<string, unknown>;
    const rawRequestId = redacted.requestId;
    const requestId = typeof rawRequestId === 'string' ? rawRequestId : null;
    const { requestId: _omitted, ...rest } = redacted;

    const entry = {
      time: now().toISOString(),
      level,
      message,
      requestId,
      ...rest,
    };

    sink.write(`${JSON.stringify(entry)}\n`);
  };

  return {
    debug: (message, context) => emit(stdout, 'debug', message, context),
    info: (message, context) => emit(stdout, 'info', message, context),
    warn: (message, context) => emit(stderr, 'warn', message, context),
    error: (message, context) => emit(stderr, 'error', message, context),
  };
}

export const log: Logger = createLogger();
