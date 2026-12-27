import postgres from 'postgres';

export type Sql = postgres.Sql;
export type Tx = postgres.TransactionSql;

const IDLE_IN_TRANSACTION_TIMEOUT_MS = 30_000;

export interface DbClientOptions {
  max?: number;
  statementTimeoutMs?: number;
  idleTimeoutSeconds?: number;
  connectTimeoutSeconds?: number;
}

export function createDbClient(
  databaseUrl: string,
  options: DbClientOptions = {},
): Sql {
  const {
    max = 10,
    statementTimeoutMs = 5_000,
    idleTimeoutSeconds = 30,
    connectTimeoutSeconds = 10,
  } = options;

  return postgres(databaseUrl, {
    max,
    idle_timeout: idleTimeoutSeconds,
    connect_timeout: connectTimeoutSeconds,
    onnotice: () => {},
    connection: {
      ...(statementTimeoutMs > 0 ? { statement_timeout: statementTimeoutMs } : {}),
      // A transaction that stops halfway must not keep its locks and connection.
      idle_in_transaction_session_timeout: IDLE_IN_TRANSACTION_TIMEOUT_MS,
    },
  });
}
