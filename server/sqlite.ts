import { createRequire } from 'node:module';

export type SqlParam = string | number | bigint | Uint8Array | null;

export interface SqliteRunResult {
  changes: number | bigint;
  lastInsertRowid: number | bigint;
}

export interface SqliteStatement {
  get(...params: SqlParam[]): Record<string, unknown> | undefined;
  all(...params: SqlParam[]): Record<string, unknown>[];
  run(...params: SqlParam[]): SqliteRunResult;
}

export interface SqliteConnection {
  exec(sql: string): void;
  prepare(sql: string): SqliteStatement;
  close(): void;
}

interface RawStatement {
  get(...params: SqlParam[]): Record<string, unknown> | null | undefined;
  all(...params: SqlParam[]): Record<string, unknown>[];
  run(...params: SqlParam[]): SqliteRunResult;
}

interface RawDatabase {
  exec(sql: string): void;
  prepare(sql: string): RawStatement;
  close(): void;
}

const require = createRequire(import.meta.url);

function wrapStatement(stmt: RawStatement): SqliteStatement {
  return {
    get(...params: SqlParam[]) {
      const row = stmt.get(...params);
      return row ?? undefined;
    },
    all(...params: SqlParam[]) {
      return stmt.all(...params);
    },
    run(...params: SqlParam[]) {
      return stmt.run(...params);
    },
  };
}

/**
 * Opens a SQLite database using Bun's built-in `bun:sqlite` when running on Bun
 * or Node's built-in `node:sqlite` when running on Node.
 */
export function openSqlite(dbPath: string): SqliteConnection {
  const isBun = typeof (globalThis as { Bun?: unknown }).Bun !== 'undefined';

  let rawDb: RawDatabase;
  if (isBun) {
    const bunSqlite = require('bun:sqlite') as {
      Database: new (path: string, options?: { create?: boolean }) => RawDatabase;
    };
    rawDb = new bunSqlite.Database(dbPath, { create: true });
  } else {
    const nodeSqlite = require('node:sqlite') as {
      DatabaseSync: new (path: string) => RawDatabase;
    };
    rawDb = new nodeSqlite.DatabaseSync(dbPath);
  }

  return {
    exec(sql: string) {
      rawDb.exec(sql);
    },
    prepare(sql: string) {
      return wrapStatement(rawDb.prepare(sql));
    },
    close() {
      rawDb.close();
    },
  };
}
