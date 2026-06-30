import { Kysely } from "kysely";
import {
  eventColumns,
  eventTable,
  movieSubmissionColumns,
  movieSubmissionTable,
  presentedMovieColumns,
  presentedMovieTable,
  raffleSessionColumns,
  raffleSessionTable,
} from "../src/db/schema.js";

const raffleSessionsEventStatusIndex = "raffle_sessions_event_status_idx";
const raffleSessionsEventCreatedIndex = "raffle_sessions_event_created_idx";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable(raffleSessionTable)
    .addColumn(raffleSessionColumns.id, "text", (col) => col.primaryKey())
    .addColumn(raffleSessionColumns.eventId, "integer", (col) =>
      col.notNull().references(`${eventTable}.${eventColumns.id}`),
    )
    .addColumn(raffleSessionColumns.status, "text", (col) => col.notNull())
    .addColumn(raffleSessionColumns.startedAt, "text", (col) => col.notNull())
    .addColumn(raffleSessionColumns.revealAt, "text", (col) => col.notNull())
    .addColumn(raffleSessionColumns.durationMs, "integer", (col) => col.notNull())
    .addColumn(raffleSessionColumns.candidatesJson, "text", (col) => col.notNull())
    .addColumn(raffleSessionColumns.winnerMovieSubmissionId, "integer", (col) =>
      col.notNull().references(`${movieSubmissionTable}.${movieSubmissionColumns.id}`),
    )
    .addColumn(raffleSessionColumns.finalRotationDeg, "real", (col) => col.notNull())
    .addColumn(raffleSessionColumns.presentedMovieId, "integer", (col) =>
      col.references(`${presentedMovieTable}.${presentedMovieColumns.id}`),
    )
    .addColumn(raffleSessionColumns.createdAt, "text", (col) => col.notNull())
    .addColumn(raffleSessionColumns.updatedAt, "text", (col) => col.notNull())
    .execute();

  await db.schema
    .createIndex(raffleSessionsEventStatusIndex)
    .on(raffleSessionTable)
    .columns([raffleSessionColumns.eventId, raffleSessionColumns.status])
    .execute();

  await db.schema
    .createIndex(raffleSessionsEventCreatedIndex)
    .on(raffleSessionTable)
    .columns([raffleSessionColumns.eventId, raffleSessionColumns.createdAt])
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropIndex(raffleSessionsEventCreatedIndex).execute();
  await db.schema.dropIndex(raffleSessionsEventStatusIndex).execute();
  await db.schema.dropTable(raffleSessionTable).execute();
}
