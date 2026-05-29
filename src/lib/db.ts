import "server-only";

import mysql, {
  type Pool,
  type PoolOptions,
  type ResultSetHeader,
  type RowDataPacket,
} from "mysql2/promise";

declare global {
  var __mysqlPool: Pool | undefined;
}

function buildPool(): Pool {
  const {
    MYSQL_HOST,
    MYSQL_PORT,
    MYSQL_USER,
    MYSQL_PASSWORD,
    MYSQL_DATABASE,
    MYSQL_SSL,
    MYSQL_CONNECTION_LIMIT,
  } = process.env;

  if (!MYSQL_HOST || !MYSQL_USER || !MYSQL_DATABASE) {
    throw new Error(
      "Missing MySQL env vars. Set MYSQL_HOST, MYSQL_USER, MYSQL_DATABASE (and MYSQL_PASSWORD) in .env.local",
    );
  }

  const options: PoolOptions = {
    host: MYSQL_HOST,
    port: MYSQL_PORT ? Number(MYSQL_PORT) : 3306,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
    waitForConnections: true,
    connectionLimit: MYSQL_CONNECTION_LIMIT
      ? Number(MYSQL_CONNECTION_LIMIT)
      : 10,
    queueLimit: 0,
    namedPlaceholders: true,
    dateStrings: false,
    timezone: "Z",
    decimalNumbers: false,
  };

  if (MYSQL_SSL === "true") {
    options.ssl = { rejectUnauthorized: true };
  }

  return mysql.createPool(options);
}

export function getPool(): Pool {
  if (global.__mysqlPool) return global.__mysqlPool;
  const pool = buildPool();
  if (process.env.NODE_ENV !== "production") {
    global.__mysqlPool = pool;
  }
  return pool;
}

export async function query<T extends RowDataPacket[] = RowDataPacket[]>(
  sql: string,
  params?: unknown,
): Promise<T> {
  const [rows] = await getPool().execute<T>(sql, params as never);
  return rows;
}

export async function queryOne<T extends RowDataPacket = RowDataPacket>(
  sql: string,
  params?: unknown,
): Promise<T | null> {
  const rows = await query<T[]>(sql, params);
  return rows[0] ?? null;
}

export async function exec(
  sql: string,
  params?: unknown,
): Promise<ResultSetHeader> {
  const [result] = await getPool().execute<ResultSetHeader>(
    sql,
    params as never,
  );
  return result;
}

export async function transaction<T>(
  fn: (tx: mysql.PoolConnection) => Promise<T>,
): Promise<T> {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export type { RowDataPacket, ResultSetHeader };
