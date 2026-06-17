import { Kysely } from "kysely";
import {
  presentedMovieColumns,
  presentedMovieTable,
} from "../src/db/schema.js";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable(presentedMovieTable)
    .addColumn(presentedMovieColumns.endedAt, "text")
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable(presentedMovieTable)
    .dropColumn(presentedMovieColumns.endedAt)
    .execute();
}
