import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Kysely, sql } from "kysely";
import { Migrator, type Migration, type MigrationProvider } from "kysely/migration";
import type { Database } from "../db/types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migrationFolder = path.resolve(__dirname, "../../migrations");

const tables = [
  "movie_ratings",
  "raffle_sessions",
  "presented_movies",
  "movie_submissions",
  "event_attendants",
  "events",
  "refresh_tokens",
  "users",
] as const;

class TestMigrationProvider implements MigrationProvider {
  async getMigrations(): Promise<Record<string, Migration>> {
    const files = (await fs.readdir(migrationFolder))
      .filter((file) => /\.(ts|js)$/.test(file))
      .sort();
    const migrations: Record<string, Migration> = {};

    for (const file of files) {
      const migration = await import(pathToFileURL(path.join(migrationFolder, file)).href);
      migrations[file.replace(/\.(ts|js)$/, "")] = migration;
    }

    return migrations;
  }
}

export async function migrateTestDb(db: Kysely<Database>): Promise<void> {
  const migrator = new Migrator({
    db,
    provider: new TestMigrationProvider(),
  });

  const { error } = await migrator.migrateToLatest();

  if (error) {
    throw error;
  }
}

export async function resetTestDb(db: Kysely<Database>): Promise<void> {
  await sql`PRAGMA foreign_keys = OFF`.execute(db);

  for (const table of tables) {
    await sql.raw(`DELETE FROM ${table}`).execute(db);
  }

  await sql`DELETE FROM sqlite_sequence`.execute(db).catch(() => undefined);
  await sql`PRAGMA foreign_keys = ON`.execute(db);
}
