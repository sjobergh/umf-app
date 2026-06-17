import { Kysely, sql } from "kysely";
import {
  presentedMovieColumns,
  presentedMovieTable,
} from "../src/db/schema.js";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable(presentedMovieTable)
    .addColumn(presentedMovieColumns.status, "text", (col) => col.notNull().defaultTo("RAFFLED"))
    .execute();

  await sql`
    UPDATE ${sql.table(presentedMovieTable)}
    SET ${sql.ref(presentedMovieColumns.status)} = CASE
      WHEN ${sql.ref(presentedMovieColumns.endedAt)} IS NULL THEN 'RAFFLED'
      ELSE 'ENDED'
    END
  `.execute(db);
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable(presentedMovieTable)
    .dropColumn(presentedMovieColumns.status)
    .execute();
}
