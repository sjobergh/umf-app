import { Kysely, sql } from "kysely";
import {
  eventAttendantColumns,
  eventAttendantTable,
  eventColumns,
  eventTable,
  movieRatingColumns,
  movieRatingTable,
  movieSubmissionColumns,
  movieSubmissionTable,
  presentedMovieColumns,
  presentedMovieTable,
  userCols,
  userTable,
} from "../src/db/schema.js";

const movieRatingsAttendantPresentedUniqueIndex = "movie_ratings_attendant_presented_unique_idx";
const movieRatingsEventSubmissionIndex = "movie_ratings_event_submission_idx";
const movieRatingsPresentedMovieIndex = "movie_ratings_presented_movie_idx";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable(movieRatingTable)
    .addColumn(movieRatingColumns.id, "integer", (col) => col.primaryKey())
    .addColumn(movieRatingColumns.eventId, "integer", (col) =>
      col.notNull().references(`${eventTable}.${eventColumns.id}`),
    )
    .addColumn(movieRatingColumns.eventAttendantId, "integer", (col) =>
      col.notNull().references(`${eventAttendantTable}.${eventAttendantColumns.id}`),
    )
    .addColumn(movieRatingColumns.userId, "integer", (col) =>
      col.notNull().references(`${userTable}.${userCols.id}`),
    )
    .addColumn(movieRatingColumns.presentedMovieId, "integer", (col) =>
      col.notNull().references(`${presentedMovieTable}.${presentedMovieColumns.id}`),
    )
    .addColumn(movieRatingColumns.movieSubmissionId, "integer", (col) =>
      col.notNull().references(`${movieSubmissionTable}.${movieSubmissionColumns.id}`),
    )
    .addColumn(movieRatingColumns.rating, "real", (col) =>
      col.check(sql`${sql.ref(movieRatingColumns.rating)} IS NULL OR (${sql.ref(movieRatingColumns.rating)} >= 0 AND ${sql.ref(movieRatingColumns.rating)} <= 5 AND ${sql.ref(movieRatingColumns.rating)} * 4 = CAST(${sql.ref(movieRatingColumns.rating)} * 4 AS INTEGER))`),
    )
    .addColumn(movieRatingColumns.refrained, "integer", (col) =>
      col.notNull().defaultTo(0).check(sql`${sql.ref(movieRatingColumns.refrained)} IN (0, 1)`),
    )
    .addColumn(movieRatingColumns.createdAt, "text", (col) =>
      col.notNull().defaultTo(sql`CURRENT_TIMESTAMP`),
    )
    .addColumn(movieRatingColumns.updatedAt, "text", (col) =>
      col.notNull().defaultTo(sql`CURRENT_TIMESTAMP`),
    )
    .execute();

  await db.schema
    .createIndex(movieRatingsAttendantPresentedUniqueIndex)
    .on(movieRatingTable)
    .columns([movieRatingColumns.eventAttendantId, movieRatingColumns.presentedMovieId])
    .unique()
    .execute();

  await db.schema
    .createIndex(movieRatingsEventSubmissionIndex)
    .on(movieRatingTable)
    .columns([movieRatingColumns.eventId, movieRatingColumns.movieSubmissionId])
    .execute();

  await db.schema
    .createIndex(movieRatingsPresentedMovieIndex)
    .on(movieRatingTable)
    .column(movieRatingColumns.presentedMovieId)
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropIndex(movieRatingsPresentedMovieIndex).execute();
  await db.schema.dropIndex(movieRatingsEventSubmissionIndex).execute();
  await db.schema.dropIndex(movieRatingsAttendantPresentedUniqueIndex).execute();
  await db.schema.dropTable(movieRatingTable).execute();
}
