import postgres from 'postgres';

export type Sql = postgres.Sql;
export type Tx = postgres.TransactionSql;

const IDLE_IN_TRANSACTION_TIMEOUT_MS = 30_000;

/** Everything `work` does is saved together or not at all. Inside it, use only `tx`. */
export async function inTransaction<T>(sql: Sql, work: (tx: Tx) => Promise<T>): Promise<T> {
  return (await sql.begin(work)) as T;
}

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
