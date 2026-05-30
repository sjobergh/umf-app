import SQLite from 'better-sqlite3'
import { Kysely, SqliteDialect } from 'kysely';
import { Database } from './types.js';

const dialect = new SqliteDialect({
  database: new SQLite("data/sqlite.db"),
})

export const db = new Kysely<Database>({
  dialect,
})

//export const db = new SQLite("data/sqlite.db");

//export function query<T>(sql: string, params?: unknown[]): T[] {
//    return db.prepare(sql).all(params ?? []) as T[];
//}
//
//export function queryOne<T>(sql: string, params?: unknown[]): T | undefined {
//    return db.prepare(sql).get(params ?? []) as T | undefined;
//}
//
//export function execute(sql: string, params?: unknown[]) {
//    return db.prepare(sql).run(params ?? []);
//}
