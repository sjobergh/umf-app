import type { PresentedMovieOutput } from "@umf/shared/events";
import type { Response } from "express";
import { sql } from "kysely";

import { db } from "../db/db.js";
import {
  eventColumns,
  eventTable,
  movieSubmissionColumns,
  movieSubmissionTable,
  presentedMovieColumns,
  presentedMovieTable,
} from "../db/schema.js";
import type { NewPresentedMovie } from "../db/types.js";
import type { AuthRequest } from "../middleware/authenticate.js";
import { logger } from "../utils/logger.js";

function parseId(value: unknown): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function serializeDate(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

type PresentedMovieRow = {
  id: number;
  event_id: number;
  movie_submission_id: number;
  presented_order: number;
  presented_at: Date | string;
  movie_id: number;
  movie_event_id: number;
  movie_user_id: number;
  movie_title: string;
  movie_imdb_id: string | null;
  movie_format: string | null;
};

function toPresentedMovieOutput(row: PresentedMovieRow): PresentedMovieOutput {
  return {
    id: row.id,
    eventId: row.event_id,
    movieSubmissionId: row.movie_submission_id,
    presentedOrder: row.presented_order,
    presentedAt: serializeDate(row.presented_at),
    movie: {
      id: row.movie_id,
      eventId: row.movie_event_id,
      userId: row.movie_user_id,
      title: row.movie_title,
      imdbId: row.movie_imdb_id,
      format: row.movie_format,
    },
  };
}

async function getActiveEventId(): Promise<number | null> {
  const event = await db
    .selectFrom(eventTable)
    .select(eventColumns.id)
    .where(eventColumns.active, "=", 1)
    .executeTakeFirst();

  return event?.id ?? null;
}

async function eventExists(eventId: number): Promise<boolean> {
  const event = await db
    .selectFrom(eventTable)
    .select(eventColumns.id)
    .where(eventColumns.id, "=", eventId)
    .executeTakeFirst();

  return Boolean(event);
}

function presentedMovieSelectQuery(eventId: number) {
  return db
    .selectFrom(presentedMovieTable)
    .innerJoin(
      movieSubmissionTable,
      `${presentedMovieTable}.${presentedMovieColumns.movieSubmissionId}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.id}`,
    )
    .select([
      `${presentedMovieTable}.${presentedMovieColumns.id} as id`,
      `${presentedMovieTable}.${presentedMovieColumns.eventId} as event_id`,
      `${presentedMovieTable}.${presentedMovieColumns.movieSubmissionId} as movie_submission_id`,
      `${presentedMovieTable}.${presentedMovieColumns.presentedOrder} as presented_order`,
      `${presentedMovieTable}.${presentedMovieColumns.presentedAt} as presented_at`,
      `${movieSubmissionTable}.${movieSubmissionColumns.id} as movie_id`,
      `${movieSubmissionTable}.${movieSubmissionColumns.eventId} as movie_event_id`,
      `${movieSubmissionTable}.${movieSubmissionColumns.userId} as movie_user_id`,
      `${movieSubmissionTable}.${movieSubmissionColumns.title} as movie_title`,
      `${movieSubmissionTable}.${movieSubmissionColumns.imdbId} as movie_imdb_id`,
      `${movieSubmissionTable}.${movieSubmissionColumns.format} as movie_format`,
    ])
    .where(`${presentedMovieTable}.${presentedMovieColumns.eventId}`, "=", eventId);
}

export async function getPresentedMoviesForEvent(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  const eventId = parseId(req.params.eventId);

  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  if (!(await eventExists(eventId))) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }

  const presentedMovies = await presentedMovieSelectQuery(eventId)
    .orderBy(`${presentedMovieTable}.${presentedMovieColumns.presentedOrder}`, "asc")
    .execute() as PresentedMovieRow[];

  res.status(200).json({
    success: true,
    data: presentedMovies.map(toPresentedMovieOutput),
  });
}

export async function raffleNextMovieForActiveEvent(
  _req: AuthRequest,
  res: Response,
): Promise<void> {
  const eventId = await getActiveEventId();

  if (!eventId) {
    res.status(404).json({ success: false, error: "No active event" });
    return;
  }

  const candidate = await db
    .selectFrom(movieSubmissionTable)
    .leftJoin(presentedMovieTable, (join) =>
      join
        .onRef(
          `${presentedMovieTable}.${presentedMovieColumns.movieSubmissionId}`,
          "=",
          `${movieSubmissionTable}.${movieSubmissionColumns.id}`,
        )
        .on(`${presentedMovieTable}.${presentedMovieColumns.eventId}`, "=", eventId),
    )
    .select([
      `${movieSubmissionTable}.${movieSubmissionColumns.id} as id`,
    ])
    .where(`${movieSubmissionTable}.${movieSubmissionColumns.eventId}`, "=", eventId)
    .where(`${presentedMovieTable}.${presentedMovieColumns.id}`, "is", null)
    .orderBy(sql`random()`)
    .executeTakeFirst();

  if (!candidate) {
    res.status(409).json({ success: false, error: "No unpresented movie submissions available" });
    return;
  }

  const currentMax = await db
    .selectFrom(presentedMovieTable)
    .select((eb) => eb.fn.max<number>(presentedMovieColumns.presentedOrder).as("maxOrder"))
    .where(presentedMovieColumns.eventId, "=", eventId)
    .executeTakeFirst();

  const presentedMovieData: NewPresentedMovie = {
    event_id: eventId,
    movie_submission_id: candidate.id,
    presented_order: (currentMax?.maxOrder ?? 0) + 1,
    presented_at: new Date().toISOString(),
  };

  const presentedMovie = await db
    .insertInto(presentedMovieTable)
    .values(presentedMovieData)
    .returningAll()
    .executeTakeFirst();

  if (!presentedMovie) {
    res.status(500).json({ success: false, error: "Failed to store raffled movie" });
    return;
  }

  const row = await presentedMovieSelectQuery(eventId)
    .where(`${presentedMovieTable}.${presentedMovieColumns.id}`, "=", presentedMovie.id)
    .executeTakeFirst() as PresentedMovieRow | undefined;

  if (!row) {
    res.status(500).json({ success: false, error: "Failed to load raffled movie" });
    return;
  }

  logger.info(`Raffled movie submission id=${candidate.id} for active event=${eventId}`);

  res.status(201).json({
    success: true,
    data: toPresentedMovieOutput(row),
  });
}
