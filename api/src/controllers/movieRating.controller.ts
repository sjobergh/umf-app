import {
  PresentedMovieStatus,
  movieRatingBatchInputSchema,
  type CalculatedMovieRatingOutput,
  type MovieRatingOutput,
  type RateableMovieRatingOutput,
} from "@umf/shared/events";
import type { Response } from "express";
import { sql } from "kysely";

import { db } from "../db/db.js";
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
} from "../db/schema.js";
import type { NewMovieRating, UpdateMovieRating } from "../db/types.js";
import type { AuthRequest } from "../middleware/authenticate.js";

function parseId(value: unknown): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function getAuthenticatedUserId(req: AuthRequest): number | null {
  return req.auth?.userId ?? null;
}

function serializeNullableDate(value: Date | string | null): string | null {
  if (value === null) return null;
  return value instanceof Date ? value.toISOString() : value;
}

function serializeDate(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

type PresentedMovieStatusValue = (typeof PresentedMovieStatus)[keyof typeof PresentedMovieStatus];

function normalizeStatus(value: string): PresentedMovieStatusValue {
  return Object.values(PresentedMovieStatus).includes(value as PresentedMovieStatusValue)
    ? (value as PresentedMovieStatusValue)
    : PresentedMovieStatus.RAFFLED;
}

type AttendantLookup = {
  id: number;
  event_id: number;
  user_id: number;
};

type RatingRow = {
  id: number;
  event_id: number;
  event_attendant_id: number;
  user_id: number;
  presented_movie_id: number;
  movie_submission_id: number;
  best_movie_rating: number | null;
  best_atmosphere_rating: number | null;
  refrained: 0 | 1;
  created_at: Date | string;
  updated_at: Date | string;
};

type RateableMovieRow = {
  presented_movie_id: number;
  presented_event_id: number;
  presented_movie_submission_id: number;
  presented_order: number;
  presented_at: Date | string;
  ended_at: Date | string | null;
  status: string;
  movie_id: number;
  movie_event_id: number;
  movie_user_id: number;
  movie_title: string;
  movie_imdb_id: string | null;
  movie_format: string | null;
  movie_duration_minutes: number | null;
  movie_thumbnail_path: string | null;
  movie_thumbnail_mime_type: string | null;
  movie_thumbnail_size_bytes: number | null;
  movie_thumbnail_source: string | null;
  movie_thumbnail_updated_at: Date | string | null;
  submitter_name: string | null;
  rating_id: number | null;
  rating_event_attendant_id: number | null;
  rating_presented_movie_id: number | null;
  rating_best_movie_value: number | null;
  rating_best_atmosphere_value: number | null;
  rating_refrained: 0 | 1 | null;
  rating_created_at: Date | string | null;
  rating_updated_at: Date | string | null;
};

type CalculatedMovieRatingRow = {
  presented_movie_id: number;
  presented_event_id: number;
  presented_movie_submission_id: number;
  presented_order: number;
  presented_at: Date | string;
  ended_at: Date | string | null;
  status: string;
  movie_id: number;
  movie_event_id: number;
  movie_user_id: number;
  movie_title: string;
  movie_imdb_id: string | null;
  movie_format: string | null;
  movie_duration_minutes: number | null;
  movie_thumbnail_path: string | null;
  movie_thumbnail_mime_type: string | null;
  movie_thumbnail_size_bytes: number | null;
  movie_thumbnail_source: string | null;
  movie_thumbnail_updated_at: Date | string | null;
  submitter_name: string | null;
  rating_count: number | string | bigint | null;
  refrained_count: number | string | bigint | null;
  best_movie_average: number | string | null;
  best_movie_count: number | string | bigint | null;
  best_atmosphere_average: number | string | null;
  best_atmosphere_count: number | string | bigint | null;
};

type PresentedMovieForRating = {
  id: number;
};

function toMovieRatingOutput(row: RatingRow): MovieRatingOutput {
  return {
    id: row.id,
    eventId: row.event_id,
    eventAttendantId: row.event_attendant_id,
    userId: row.user_id,
    presentedMovieId: row.presented_movie_id,
    movieSubmissionId: row.movie_submission_id,
    bestMovieRating: row.best_movie_rating,
    bestAtmosphereRating: row.best_atmosphere_rating,
    refrained: Boolean(row.refrained),
    createdAt: serializeDate(row.created_at),
    updatedAt: serializeDate(row.updated_at),
  };
}

function toCount(value: number | string | bigint | null): number {
  if (value === null) return 0;
  return Number(value);
}

function toAverage(value: number | string | null): number | null {
  if (value === null) return null;
  return Math.round(Number(value) * 100) / 100;
}

function toRateableMovieRatingOutput(
  row: RateableMovieRow,
  eventAttendantId: number,
  userId: number,
): RateableMovieRatingOutput {
  const rating = row.rating_id
    ? toMovieRatingOutput({
        id: row.rating_id,
        event_id: row.presented_event_id,
        event_attendant_id: row.rating_event_attendant_id ?? eventAttendantId,
        user_id: userId,
        presented_movie_id: row.rating_presented_movie_id ?? row.presented_movie_id,
        movie_submission_id: row.presented_movie_submission_id,
        best_movie_rating: row.rating_best_movie_value,
        best_atmosphere_rating: row.rating_best_atmosphere_value,
        refrained: row.rating_refrained ?? 0,
        created_at: row.rating_created_at ?? "",
        updated_at: row.rating_updated_at ?? "",
      })
    : null;

  return {
    presentedMovie: {
      id: row.presented_movie_id,
      eventId: row.presented_event_id,
      movieSubmissionId: row.presented_movie_submission_id,
      presentedOrder: row.presented_order,
      presentedAt: serializeDate(row.presented_at),
      endedAt: serializeNullableDate(row.ended_at),
      status: normalizeStatus(row.status),
      movie: {
        id: row.movie_id,
        eventId: row.movie_event_id,
        userId: row.movie_user_id,
        title: row.movie_title,
        imdbId: row.movie_imdb_id,
        format: row.movie_format,
        durationMinutes: row.movie_duration_minutes,
        thumbnailUrl: row.movie_thumbnail_path
          ? `/api/events/${row.movie_event_id}/movie-submissions/${row.movie_id}/thumbnail`
          : null,
        thumbnailMimeType: row.movie_thumbnail_mime_type,
        thumbnailSizeBytes: row.movie_thumbnail_size_bytes,
        thumbnailSource: row.movie_thumbnail_source,
        thumbnailUpdatedAt: serializeNullableDate(row.movie_thumbnail_updated_at),
      },
    },
    submitterName: row.submitter_name,
    rating,
  };
}

function toCalculatedMovieRatingOutput(row: CalculatedMovieRatingRow): CalculatedMovieRatingOutput {
  return {
    presentedMovie: {
      id: row.presented_movie_id,
      eventId: row.presented_event_id,
      movieSubmissionId: row.presented_movie_submission_id,
      presentedOrder: row.presented_order,
      presentedAt: serializeDate(row.presented_at),
      endedAt: serializeNullableDate(row.ended_at),
      status: normalizeStatus(row.status),
      movie: {
        id: row.movie_id,
        eventId: row.movie_event_id,
        userId: row.movie_user_id,
        title: row.movie_title,
        imdbId: row.movie_imdb_id,
        format: row.movie_format,
        durationMinutes: row.movie_duration_minutes,
        thumbnailUrl: row.movie_thumbnail_path
          ? `/api/events/${row.movie_event_id}/movie-submissions/${row.movie_id}/thumbnail`
          : null,
        thumbnailMimeType: row.movie_thumbnail_mime_type,
        thumbnailSizeBytes: row.movie_thumbnail_size_bytes,
        thumbnailSource: row.movie_thumbnail_source,
        thumbnailUpdatedAt: serializeNullableDate(row.movie_thumbnail_updated_at),
      },
    },
    submitterName: row.submitter_name,
    ratingCount: toCount(row.rating_count),
    refrainedCount: toCount(row.refrained_count),
    bestMovieRating: {
      average: toAverage(row.best_movie_average),
      count: toCount(row.best_movie_count),
    },
    bestAtmosphereRating: {
      average: toAverage(row.best_atmosphere_average),
      count: toCount(row.best_atmosphere_count),
    },
  };
}

async function getActiveEvent(eventId: number): Promise<{ id: number; active: 0 | 1 } | null> {
  const event = await db
    .selectFrom(eventTable)
    .select([eventColumns.id, eventColumns.active])
    .where(eventColumns.id, "=", eventId)
    .executeTakeFirst();

  return event ?? null;
}

async function getAttendant(eventId: number, userId: number): Promise<AttendantLookup | null> {
  const attendant = await db
    .selectFrom(eventAttendantTable)
    .select([
      eventAttendantColumns.id,
      eventAttendantColumns.eventId,
      eventAttendantColumns.userId,
    ])
    .where(eventAttendantColumns.eventId, "=", eventId)
    .where(eventAttendantColumns.userId, "=", userId)
    .orderBy(eventAttendantColumns.id, "asc")
    .executeTakeFirst();

  return attendant ?? null;
}

async function getEligibleContext(req: AuthRequest, res: Response): Promise<{
  eventId: number;
  userId: number;
  attendant: AttendantLookup;
} | null> {
  const eventId = parseId(req.params.eventId);
  const userId = getAuthenticatedUserId(req);

  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return null;
  }

  if (!userId) {
    res.status(401).json({ success: false, error: "Authentication required" });
    return null;
  }

  const event = await getActiveEvent(eventId);
  if (!event) {
    res.status(404).json({ success: false, error: "Event not found" });
    return null;
  }

  if (!event.active) {
    res.status(403).json({ success: false, error: "Ratings are available only for the active event" });
    return null;
  }

  const attendant = await getAttendant(eventId, userId);
  if (!attendant) {
    res.status(403).json({ success: false, error: "Only active event attendees can rate movies" });
    return null;
  }

  return { eventId, userId, attendant };
}

async function loadRateableMovieRatings(
  eventId: number,
  attendantId: number,
  userId: number,
): Promise<RateableMovieRatingOutput[]> {
  const rows = await db
    .selectFrom(presentedMovieTable)
    .innerJoin(
      movieSubmissionTable,
      `${presentedMovieTable}.${presentedMovieColumns.movieSubmissionId}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.id}`,
    )
    .leftJoin(
      userTable,
      `${userTable}.${userCols.id}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.userId}`,
    )
    .leftJoin(movieRatingTable, (join) =>
      join
        .onRef(
          `${movieRatingTable}.${movieRatingColumns.presentedMovieId}`,
          "=",
          `${presentedMovieTable}.${presentedMovieColumns.id}`,
        )
        .on(`${movieRatingTable}.${movieRatingColumns.eventAttendantId}`, "=", attendantId),
    )
    .select([
      `${presentedMovieTable}.${presentedMovieColumns.id} as presented_movie_id`,
      `${presentedMovieTable}.${presentedMovieColumns.eventId} as presented_event_id`,
      `${presentedMovieTable}.${presentedMovieColumns.movieSubmissionId} as presented_movie_submission_id`,
      `${presentedMovieTable}.${presentedMovieColumns.presentedOrder} as presented_order`,
      `${presentedMovieTable}.${presentedMovieColumns.presentedAt} as presented_at`,
      `${presentedMovieTable}.${presentedMovieColumns.endedAt} as ended_at`,
      `${presentedMovieTable}.${presentedMovieColumns.status} as status`,
      `${movieSubmissionTable}.${movieSubmissionColumns.id} as movie_id`,
      `${movieSubmissionTable}.${movieSubmissionColumns.eventId} as movie_event_id`,
      `${movieSubmissionTable}.${movieSubmissionColumns.userId} as movie_user_id`,
      `${movieSubmissionTable}.${movieSubmissionColumns.title} as movie_title`,
      `${movieSubmissionTable}.${movieSubmissionColumns.imdbId} as movie_imdb_id`,
      `${movieSubmissionTable}.${movieSubmissionColumns.format} as movie_format`,
      `${movieSubmissionTable}.${movieSubmissionColumns.durationMinutes} as movie_duration_minutes`,
      `${movieSubmissionTable}.${movieSubmissionColumns.thumbnailPath} as movie_thumbnail_path`,
      `${movieSubmissionTable}.${movieSubmissionColumns.thumbnailMimeType} as movie_thumbnail_mime_type`,
      `${movieSubmissionTable}.${movieSubmissionColumns.thumbnailSizeBytes} as movie_thumbnail_size_bytes`,
      `${movieSubmissionTable}.${movieSubmissionColumns.thumbnailSource} as movie_thumbnail_source`,
      `${movieSubmissionTable}.${movieSubmissionColumns.thumbnailUpdatedAt} as movie_thumbnail_updated_at`,
      `${userTable}.${userCols.realname} as submitter_name`,
      `${movieRatingTable}.${movieRatingColumns.id} as rating_id`,
      `${movieRatingTable}.${movieRatingColumns.eventAttendantId} as rating_event_attendant_id`,
      `${movieRatingTable}.${movieRatingColumns.presentedMovieId} as rating_presented_movie_id`,
      `${movieRatingTable}.${movieRatingColumns.bestMovieRating} as rating_best_movie_value`,
      `${movieRatingTable}.${movieRatingColumns.bestAtmosphereRating} as rating_best_atmosphere_value`,
      `${movieRatingTable}.${movieRatingColumns.refrained} as rating_refrained`,
      `${movieRatingTable}.${movieRatingColumns.createdAt} as rating_created_at`,
      `${movieRatingTable}.${movieRatingColumns.updatedAt} as rating_updated_at`,
    ])
    .where(`${presentedMovieTable}.${presentedMovieColumns.eventId}`, "=", eventId)
    .where(`${presentedMovieTable}.${presentedMovieColumns.status}`, "=", PresentedMovieStatus.ENDED)
    .orderBy(`${presentedMovieTable}.${presentedMovieColumns.presentedOrder}`, "asc")
    .execute() as RateableMovieRow[];

  return rows.map((row) => toRateableMovieRatingOutput(row, attendantId, userId));
}

async function loadCalculatedMovieRatings(eventId: number): Promise<CalculatedMovieRatingOutput[]> {
  const rows = await db
    .selectFrom(presentedMovieTable)
    .innerJoin(
      movieSubmissionTable,
      `${presentedMovieTable}.${presentedMovieColumns.movieSubmissionId}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.id}`,
    )
    .leftJoin(
      userTable,
      `${userTable}.${userCols.id}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.userId}`,
    )
    .leftJoin(
      movieRatingTable,
      `${movieRatingTable}.${movieRatingColumns.presentedMovieId}`,
      `${presentedMovieTable}.${presentedMovieColumns.id}`,
    )
    .select([
      `${presentedMovieTable}.${presentedMovieColumns.id} as presented_movie_id`,
      `${presentedMovieTable}.${presentedMovieColumns.eventId} as presented_event_id`,
      `${presentedMovieTable}.${presentedMovieColumns.movieSubmissionId} as presented_movie_submission_id`,
      `${presentedMovieTable}.${presentedMovieColumns.presentedOrder} as presented_order`,
      `${presentedMovieTable}.${presentedMovieColumns.presentedAt} as presented_at`,
      `${presentedMovieTable}.${presentedMovieColumns.endedAt} as ended_at`,
      `${presentedMovieTable}.${presentedMovieColumns.status} as status`,
      `${movieSubmissionTable}.${movieSubmissionColumns.id} as movie_id`,
      `${movieSubmissionTable}.${movieSubmissionColumns.eventId} as movie_event_id`,
      `${movieSubmissionTable}.${movieSubmissionColumns.userId} as movie_user_id`,
      `${movieSubmissionTable}.${movieSubmissionColumns.title} as movie_title`,
      `${movieSubmissionTable}.${movieSubmissionColumns.imdbId} as movie_imdb_id`,
      `${movieSubmissionTable}.${movieSubmissionColumns.format} as movie_format`,
      `${movieSubmissionTable}.${movieSubmissionColumns.durationMinutes} as movie_duration_minutes`,
      `${movieSubmissionTable}.${movieSubmissionColumns.thumbnailPath} as movie_thumbnail_path`,
      `${movieSubmissionTable}.${movieSubmissionColumns.thumbnailMimeType} as movie_thumbnail_mime_type`,
      `${movieSubmissionTable}.${movieSubmissionColumns.thumbnailSizeBytes} as movie_thumbnail_size_bytes`,
      `${movieSubmissionTable}.${movieSubmissionColumns.thumbnailSource} as movie_thumbnail_source`,
      `${movieSubmissionTable}.${movieSubmissionColumns.thumbnailUpdatedAt} as movie_thumbnail_updated_at`,
      `${userTable}.${userCols.realname} as submitter_name`,
      sql<number>`count(${sql.ref(`${movieRatingTable}.${movieRatingColumns.id}`)})`.as("rating_count"),
      sql<number>`sum(case when ${sql.ref(`${movieRatingTable}.${movieRatingColumns.refrained}`)} = 1 then 1 else 0 end)`.as("refrained_count"),
      sql<number>`avg(${sql.ref(`${movieRatingTable}.${movieRatingColumns.bestMovieRating}`)})`.as("best_movie_average"),
      sql<number>`count(${sql.ref(`${movieRatingTable}.${movieRatingColumns.bestMovieRating}`)})`.as("best_movie_count"),
      sql<number>`avg(${sql.ref(`${movieRatingTable}.${movieRatingColumns.bestAtmosphereRating}`)})`.as("best_atmosphere_average"),
      sql<number>`count(${sql.ref(`${movieRatingTable}.${movieRatingColumns.bestAtmosphereRating}`)})`.as("best_atmosphere_count"),
    ])
    .where(`${presentedMovieTable}.${presentedMovieColumns.eventId}`, "=", eventId)
    .where(`${presentedMovieTable}.${presentedMovieColumns.status}`, "=", PresentedMovieStatus.ENDED)
    .groupBy([
      `${presentedMovieTable}.${presentedMovieColumns.id}`,
      `${presentedMovieTable}.${presentedMovieColumns.eventId}`,
      `${presentedMovieTable}.${presentedMovieColumns.movieSubmissionId}`,
      `${presentedMovieTable}.${presentedMovieColumns.presentedOrder}`,
      `${presentedMovieTable}.${presentedMovieColumns.presentedAt}`,
      `${presentedMovieTable}.${presentedMovieColumns.endedAt}`,
      `${presentedMovieTable}.${presentedMovieColumns.status}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.id}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.eventId}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.userId}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.title}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.imdbId}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.format}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.durationMinutes}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.thumbnailPath}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.thumbnailMimeType}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.thumbnailSizeBytes}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.thumbnailSource}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.thumbnailUpdatedAt}`,
      `${userTable}.${userCols.realname}`,
    ])
    .orderBy(`${presentedMovieTable}.${presentedMovieColumns.presentedOrder}`, "asc")
    .execute() as CalculatedMovieRatingRow[];

  return rows.map(toCalculatedMovieRatingOutput);
}

async function loadPresentedMoviesForRating(
  eventId: number,
  presentedMovieIds: number[],
): Promise<PresentedMovieForRating[]> {
  if (presentedMovieIds.length === 0) return [];

  return db
    .selectFrom(presentedMovieTable)
    .innerJoin(
      movieSubmissionTable,
      `${presentedMovieTable}.${presentedMovieColumns.movieSubmissionId}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.id}`,
    )
    .select([
      `${presentedMovieTable}.${presentedMovieColumns.id} as id`,
    ])
    .where(`${presentedMovieTable}.${presentedMovieColumns.eventId}`, "=", eventId)
    .where(`${presentedMovieTable}.${presentedMovieColumns.status}`, "=", PresentedMovieStatus.ENDED)
    .where(`${presentedMovieTable}.${presentedMovieColumns.id}`, "in", presentedMovieIds)
    .execute() as Promise<PresentedMovieForRating[]>;
}

export async function getCalculatedMovieRatingsForEvent(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  const eventId = parseId(req.params.eventId);
  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  const event = await db
    .selectFrom(eventTable)
    .select(eventColumns.id)
    .where(eventColumns.id, "=", eventId)
    .executeTakeFirst();

  if (!event) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }

  res.status(200).json({
    success: true,
    data: await loadCalculatedMovieRatings(eventId),
  });
}

export async function getMyMovieRatingsForEvent(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  const context = await getEligibleContext(req, res);
  if (!context) return;

  res.status(200).json({
    success: true,
    data: await loadRateableMovieRatings(context.eventId, context.attendant.id, context.userId),
  });
}

export async function saveMyMovieRatingsForEvent(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  const context = await getEligibleContext(req, res);
  if (!context) return;

  const parsed = movieRatingBatchInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid rating input",
    });
    return;
  }

  const presentedMovieIds = parsed.data.ratings.map((rating) => rating.presentedMovieId);
  const uniquePresentedMovieIds = [...new Set(presentedMovieIds)];
  if (uniquePresentedMovieIds.length !== presentedMovieIds.length) {
    res.status(400).json({ success: false, error: "Duplicate movie ratings are not allowed" });
    return;
  }

  const presentedMovies = await loadPresentedMoviesForRating(context.eventId, uniquePresentedMovieIds);
  const validPresentedMovieIds = new Set(presentedMovies.map((movie) => movie.id));

  if (validPresentedMovieIds.size !== uniquePresentedMovieIds.length) {
    res.status(400).json({
      success: false,
      error: "Only ended movies can be rated",
    });
    return;
  }

  await db.transaction().execute(async (trx) => {
    const now = new Date().toISOString();

    for (const ratingInput of parsed.data.ratings) {
      if (!validPresentedMovieIds.has(ratingInput.presentedMovieId)) continue;

      const existing = await trx
        .selectFrom(movieRatingTable)
        .select(movieRatingColumns.id)
        .where(movieRatingColumns.eventAttendantId, "=", context.attendant.id)
        .where(movieRatingColumns.presentedMovieId, "=", ratingInput.presentedMovieId)
        .executeTakeFirst();

      const bestMovieRating = ratingInput.refrained ? null : ratingInput.bestMovieRating;
      const bestAtmosphereRating = ratingInput.refrained ? null : ratingInput.bestAtmosphereRating;
      const refrained = ratingInput.refrained ? 1 : 0;

      if (existing) {
        const update: UpdateMovieRating = {
          best_movie_rating: bestMovieRating,
          best_atmosphere_rating: bestAtmosphereRating,
          refrained,
          updated_at: now,
        };

        await trx
          .updateTable(movieRatingTable)
          .set(update)
          .where(movieRatingColumns.id, "=", existing.id)
          .execute();
      } else {
        const insert: NewMovieRating = {
          event_attendant_id: context.attendant.id,
          presented_movie_id: ratingInput.presentedMovieId,
          best_movie_rating: bestMovieRating,
          best_atmosphere_rating: bestAtmosphereRating,
          refrained,
          created_at: now,
          updated_at: now,
        };

        await trx.insertInto(movieRatingTable).values(insert).execute();
      }
    }
  });

  res.status(200).json({
    success: true,
    data: await loadRateableMovieRatings(context.eventId, context.attendant.id, context.userId),
  });
}
