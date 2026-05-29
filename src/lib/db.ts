import "server-only";

import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import path from "node:path";

import * as schema from "./db/schema";

declare global {
  var __sqliteClient: Database.Database | undefined;
  var __db: BetterSQLite3Database<typeof schema> | undefined;
}

function resolveDbPath(): string {
  const url = process.env.DATABASE_URL ?? "./data/ossify.db";
  const filePath = url.startsWith("file:") ? url.slice("file:".length) : url;
  return path.isAbsolute(filePath)
    ? filePath
    : path.resolve(process.cwd(), filePath);
}

function getClient(): Database.Database {
  if (global.__sqliteClient) return global.__sqliteClient;

  const dbPath = resolveDbPath();
  mkdirSync(path.dirname(dbPath), { recursive: true });

  const client = new Database(dbPath);
  client.pragma("journal_mode = WAL");
  client.pragma("foreign_keys = ON");

  if (process.env.NODE_ENV !== "production") {
    global.__sqliteClient = client;
  }

  return client;
}

export function getDb(): BetterSQLite3Database<typeof schema> {
  if (global.__db) return global.__db;

  const db = drizzle(getClient(), { schema });

  if (process.env.NODE_ENV !== "production") {
    global.__db = db;
  }

  return db;
}

export const db = getDb();
export { schema };
