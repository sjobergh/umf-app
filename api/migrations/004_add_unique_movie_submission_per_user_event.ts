import { Kysely, sql } from "kysely";
import {
  movieSubmissionColumns,
  movieSubmissionTable,
} from "../src/db/schema.js";

const movieSubmissionsEventUserUniqueIndex = "movie_submissions_event_user_unique_idx";

export async function up(db: Kysely<any>): Promise<void> {
  await sql`
    DELETE FROM ${sql.table(movieSubmissionTable)}
    WHERE ${sql.ref(movieSubmissionColumns.id)} NOT IN (
      SELECT MIN(${sql.ref(movieSubmissionColumns.id)})
      FROM ${sql.table(movieSubmissionTable)}
      GROUP BY ${sql.ref(movieSubmissionColumns.eventId)}, ${sql.ref(movieSubmissionColumns.userId)}
    )
  `.execute(db);

  await db.schema
    .createIndex(movieSubmissionsEventUserUniqueIndex)
    .on(movieSubmissionTable)
    .columns([movieSubmissionColumns.eventId, movieSubmissionColumns.userId])
    .unique()
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropIndex(movieSubmissionsEventUserUniqueIndex).execute();
}
