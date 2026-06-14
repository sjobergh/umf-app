import { Kysely, sql } from "kysely";
import {
  eventAttendantColumns,
  eventAttendantTable,
  movieSubmissionColumns,
  movieSubmissionTable,
} from "../src/db/schema.js";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable(eventAttendantTable)
    .addColumn(eventAttendantColumns.participatingDays, "text", (col) =>
      col.notNull().defaultTo("[]"),
    )
    .execute();

  await db.schema
    .alterTable(eventAttendantTable)
    .addColumn(eventAttendantColumns.foodParticipation, "text")
    .execute();

  await db.schema
    .alterTable(movieSubmissionTable)
    .addColumn(movieSubmissionColumns.title, "text")
    .execute();

  await db.schema
    .alterTable(movieSubmissionTable)
    .addColumn(movieSubmissionColumns.imdbId, "text")
    .execute();

  await db.schema
    .alterTable(movieSubmissionTable)
    .addColumn(movieSubmissionColumns.format, "text")
    .execute();

  await sql`UPDATE ${sql.table(movieSubmissionTable)} SET ${sql.ref(movieSubmissionColumns.title)} = 'Untitled movie' WHERE ${sql.ref(movieSubmissionColumns.title)} IS NULL`.execute(db);
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.alterTable(movieSubmissionTable).dropColumn(movieSubmissionColumns.format).execute();
  await db.schema.alterTable(movieSubmissionTable).dropColumn(movieSubmissionColumns.imdbId).execute();
  await db.schema.alterTable(movieSubmissionTable).dropColumn(movieSubmissionColumns.title).execute();
  await db.schema.alterTable(eventAttendantTable).dropColumn(eventAttendantColumns.foodParticipation).execute();
  await db.schema.alterTable(eventAttendantTable).dropColumn(eventAttendantColumns.participatingDays).execute();
}
