import "server-only";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { openDatabase } from "./open-db.ts";

const globalDb = globalThis as unknown as { __commeyDb?: DatabaseSync };

/** One connection per process, opened on first use (never at build time). */
export function db(): DatabaseSync {
  return (globalDb.__commeyDb ??= openDatabase());
}

export function all<T>(sql: string, ...params: SQLInputValue[]): T[] {
  // node:sqlite rows have no prototype, which React refuses to pass to the browser: copy them.
  return db().prepare(sql).all(...params).map((row) => ({ ...row })) as T[];
}
export function get<T>(sql: string, ...params: SQLInputValue[]): T | undefined {
  const row = db().prepare(sql).get(...params);
  return row ? ({ ...row } as T) : undefined;
}
export function run(sql: string, ...params: SQLInputValue[]) {
  return db().prepare(sql).run(...params);
}

/** Runs `fn` atomically. Must be synchronous: node:sqlite shares one connection. */
export function transaction<T>(fn: () => T): T {
  const d = db();
  d.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    d.exec("COMMIT");
    return result;
  } catch (error) {
    d.exec("ROLLBACK");
    throw error;
  }
}
