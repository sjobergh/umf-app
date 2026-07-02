import { Kysely } from "kysely";
import {
  movieSubmissionColumns,
  movieSubmissionTable,
} from "../src/db/schema.js";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable(movieSubmissionTable)
    .addColumn(movieSubmissionColumns.durationMinutes, "integer")
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable(movieSubmissionTable)
    .dropColumn(movieSubmissionColumns.durationMinutes)
    .execute();
}
