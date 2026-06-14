import { Kysely } from "kysely";
import {
  eventColumns,
  eventTable,
  movieSubmissionColumns,
  movieSubmissionTable,
  presentedMovieColumns,
  presentedMovieTable,
} from "../src/db/schema.js";

const presentedMoviesEventOrderUniqueIndex = "presented_movies_event_order_unique_idx";
const presentedMoviesEventSubmissionUniqueIndex = "presented_movies_event_submission_unique_idx";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable(presentedMovieTable)
    .addColumn(presentedMovieColumns.id, "integer", (col) => col.primaryKey())
    .addColumn(presentedMovieColumns.eventId, "integer", (col) =>
      col.notNull().references(`${eventTable}.${eventColumns.id}`),
    )
    .addColumn(presentedMovieColumns.movieSubmissionId, "integer", (col) =>
      col.notNull().references(`${movieSubmissionTable}.${movieSubmissionColumns.id}`),
    )
    .addColumn(presentedMovieColumns.presentedOrder, "integer", (col) => col.notNull())
    .addColumn(presentedMovieColumns.presentedAt, "text", (col) => col.notNull())
    .execute();

  await db.schema
    .createIndex(presentedMoviesEventOrderUniqueIndex)
    .on(presentedMovieTable)
    .columns([presentedMovieColumns.eventId, presentedMovieColumns.presentedOrder])
    .unique()
    .execute();

  await db.schema
    .createIndex(presentedMoviesEventSubmissionUniqueIndex)
    .on(presentedMovieTable)
    .columns([presentedMovieColumns.eventId, presentedMovieColumns.movieSubmissionId])
    .unique()
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropIndex(presentedMoviesEventSubmissionUniqueIndex).execute();
  await db.schema.dropIndex(presentedMoviesEventOrderUniqueIndex).execute();
  await db.schema.dropTable(presentedMovieTable).execute();
}
