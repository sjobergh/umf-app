import SQLite from "better-sqlite3";
import { Kysely, SqliteDialect } from "kysely";
import { Database } from "./types.js";
import { config } from "../config.js";

const dialect = new SqliteDialect({
  database: new SQLite(config.databasePath),
});

export const db = new Kysely<Database>({
  dialect,
});
