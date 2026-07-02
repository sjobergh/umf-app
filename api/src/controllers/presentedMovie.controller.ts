import { LiveRaffleStreamEvent, PresentedMovieStatus, type PresentedMovieOutput } from "@umf/shared/events";
import type { Response } from "express";

import { db } from "../db/db.js";
import {
  eventColumns,
  eventTable,
  movieRatingColumns,
  movieRatingTable,
  movieSubmissionColumns,
  movieSubmissionTable,
  presentedMovieColumns,
  presentedMovieTable,
  raffleSessionColumns,
  raffleSessionTable,
  userCols,
  userTable,
} from "../db/schema.js";
import type { NewPresentedMovie } from "../db/types.js";
import type { AuthRequest } from "../middleware/authenticate.js";
import { logger } from "../utils/logger.js";
import { broadcastRaffleEvent, getLiveRaffleState, hasSpinningRaffle } from "../services/liveRaffle.service.js";
import { sendNotificationToEventParticipants } from "../services/pushNotification.service.js";

type DbExecutor = typeof db;

type Status = (typeof PresentedMovieStatus)[keyof typeof PresentedMovieStatus];

function parseId(value: unknown): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function serializeNullableDate(value: Date | string | null): string | null {
  if (value === null) return null;
  return value instanceof Date ? value.toISOString() : value;
}

type PresentedMovieRow = {
  id: number;
  event_id: number;
  movie_submission_id: number;
  presented_order: number;
  presented_at: Date | string;
  ended_at: Date | string | null;
  status: Status;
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
};

type RaffleCandidate = {
  id: number;
  totalTickets: number;
};

function normalizeStatus(value: string): Status {
  return Object.values(PresentedMovieStatus).includes(value as Status)
    ? (value as Status)
    : PresentedMovieStatus.RAFFLED;
}

function movieThumbnailUrl(row: PresentedMovieRow): string | null {
  return row.movie_thumbnail_path
    ? `/api/events/${row.movie_event_id}/movie-submissions/${row.movie_id}/thumbnail`
    : null;
}

function toPresentedMovieOutput(row: PresentedMovieRow): PresentedMovieOutput {
  return {
    id: row.id,
    eventId: row.event_id,
    movieSubmissionId: row.movie_submission_id,
    presentedOrder: row.presented_order,
    presentedAt: serializeNullableDate(row.presented_at) ?? "",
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
      thumbnailUrl: movieThumbnailUrl(row),
      thumbnailMimeType: row.movie_thumbnail_mime_type,
      thumbnailSizeBytes: row.movie_thumbnail_size_bytes,
      thumbnailSource: row.movie_thumbnail_source,
      thumbnailUpdatedAt: serializeNullableDate(row.movie_thumbnail_updated_at),
    },
  };
}

async function getActiveEventId(executor: DbExecutor = db): Promise<number | null> {
  const event = await executor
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

function presentedMovieSelectQuery(executor: DbExecutor, eventId: number) {
  return executor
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
    ])
    .where(`${presentedMovieTable}.${presentedMovieColumns.eventId}`, "=", eventId);
}

async function getLatestPresentedMovie(executor: DbExecutor, eventId: number) {
  return executor
    .selectFrom(presentedMovieTable)
    .selectAll()
    .where(presentedMovieColumns.eventId, "=", eventId)
    .orderBy(presentedMovieColumns.presentedOrder, "desc")
    .executeTakeFirst();
}

async function getCurrentPresentedMovie(executor: DbExecutor, eventId: number) {
  const latest = await getLatestPresentedMovie(executor, eventId);
  return latest && latest.status !== PresentedMovieStatus.ENDED ? latest : null;
}

async function loadPresentedMovieOutput(
  executor: DbExecutor,
  eventId: number,
  id: number,
): Promise<PresentedMovieOutput | null> {
  const row = await presentedMovieSelectQuery(executor, eventId)
    .where(`${presentedMovieTable}.${presentedMovieColumns.id}`, "=", id)
    .executeTakeFirst() as PresentedMovieRow | undefined;

  return row ? toPresentedMovieOutput(row) : null;
}

async function pickRaffledMovieSubmission(
  executor: DbExecutor,
  eventId: number,
  excludedMovieSubmissionId?: number,
): Promise<RaffleCandidate | null> {
  const candidates = await executor
    .selectFrom(movieSubmissionTable)
    .innerJoin(
      userTable,
      `${userTable}.${userCols.id}`,
      `${movieSubmissionTable}.${movieSubmissionColumns.userId}`,
    )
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
      `${userTable}.${userCols.raffleTickets} as raffle_tickets`,
    ])
    .where(`${movieSubmissionTable}.${movieSubmissionColumns.eventId}`, "=", eventId)
    .where(`${presentedMovieTable}.${presentedMovieColumns.id}`, "is", null)
    .where(`${userTable}.${userCols.raffleTickets}`, ">", 0)
    .$if(Boolean(excludedMovieSubmissionId), (qb) =>
      qb.where(`${movieSubmissionTable}.${movieSubmissionColumns.id}`, "!=", excludedMovieSubmissionId ?? 0),
    )
    .execute();

  const totalTickets = candidates.reduce((sum, candidate) => sum + candidate.raffle_tickets, 0);
  if (totalTickets <= 0) return null;

  const winningTicket = Math.floor(Math.random() * totalTickets) + 1;
  let cumulativeTickets = 0;
  const candidate = candidates.find((current) => {
    cumulativeTickets += current.raffle_tickets;
    return winningTicket <= cumulativeTickets;
  });

  return candidate ? { id: candidate.id, totalTickets } : null;
}

async function insertRaffledPresentedMovie(
  executor: DbExecutor,
  eventId: number,
  candidate: RaffleCandidate,
): Promise<PresentedMovieOutput> {
  const currentMax = await executor
    .selectFrom(presentedMovieTable)
    .select((eb) => eb.fn.max<number>(presentedMovieColumns.presentedOrder).as("maxOrder"))
    .where(presentedMovieColumns.eventId, "=", eventId)
    .executeTakeFirst();

  const presentedMovieData: NewPresentedMovie = {
    event_id: eventId,
    movie_submission_id: candidate.id,
    presented_order: (currentMax?.maxOrder ?? 0) + 1,
    presented_at: new Date().toISOString(),
    ended_at: null,
    status: PresentedMovieStatus.RAFFLED,
  };

  const presentedMovie = await executor
    .insertInto(presentedMovieTable)
    .values(presentedMovieData)
    .returningAll()
    .executeTakeFirst();

  if (!presentedMovie) throw new Error("Failed to store raffled movie");

  const output = await loadPresentedMovieOutput(executor, eventId, presentedMovie.id);
  if (!output) throw new Error("Failed to load raffled movie");

  logger.info(`Raffled movie submission id=${candidate.id} for active event=${eventId} from ${candidate.totalTickets} ticket(s)`);

  return output;
}

async function createRaffledPresentedMovie(
  executor: DbExecutor,
  eventId: number,
): Promise<PresentedMovieOutput | null> {
  const candidate = await pickRaffledMovieSubmission(executor, eventId);
  return candidate ? insertRaffledPresentedMovie(executor, eventId, candidate) : null;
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

  const presentedMovies = await presentedMovieSelectQuery(db, eventId)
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

  const latest = await getLatestPresentedMovie(db, eventId);
  if (latest && latest.status !== PresentedMovieStatus.ENDED) {
    res.status(409).json({ success: false, error: "Latest presented movie has not ended" });
    return;
  }

  const presentedMovie = await createRaffledPresentedMovie(db, eventId);

  if (!presentedMovie) {
    res.status(409).json({ success: false, error: "No eligible unpresented movie submissions with raffle tickets available" });
    return;
  }

  res.status(201).json({ success: true, data: presentedMovie });
}

export async function reRaffleLatestMovieForActiveEvent(
  _req: AuthRequest,
  res: Response,
): Promise<void> {
  const presentedMovie = await db.transaction().execute(async (trx) => {
    const executor = trx as unknown as DbExecutor;
    const eventId = await getActiveEventId(executor);

    if (!eventId) return { status: 404 as const, error: "No active event" };

    const current = await getCurrentPresentedMovie(executor, eventId);
    if (!current) return { status: 409 as const, error: "No current movie to re-raffle" };
    if (current.status !== PresentedMovieStatus.RAFFLED) {
      return { status: 409 as const, error: "Only raffled movies can be re-raffled" };
    }

    const replacementCandidate = await pickRaffledMovieSubmission(
      executor,
      eventId,
      current.movie_submission_id,
    );
    if (!replacementCandidate) {
      return { status: 409 as const, error: "No other eligible movie submissions with raffle tickets available" };
    }

    await executor
      .updateTable(raffleSessionTable)
      .set({
        [raffleSessionColumns.presentedMovieId]: null,
        [raffleSessionColumns.updatedAt]: new Date().toISOString(),
      })
      .where(raffleSessionColumns.presentedMovieId, "=", current.id)
      .execute();

    await executor
      .deleteFrom(presentedMovieTable)
      .where(presentedMovieColumns.id, "=", current.id)
      .execute();

    const replacement = await insertRaffledPresentedMovie(executor, eventId, replacementCandidate);

    logger.info(`Re-raffled active event=${eventId}; deleted presented movie id=${current.id}`);
    return { status: 201 as const, data: replacement };
  });

  if ("error" in presentedMovie) {
    res.status(presentedMovie.status).json({ success: false, error: presentedMovie.error });
    return;
  }

  res.status(201).json({ success: true, data: presentedMovie.data });
}

async function updatePresentedMovieStatus(
  req: AuthRequest,
  res: Response,
  expectedStatus: Status,
  nextStatus: Status,
): Promise<void> {
  const eventId = parseId(req.params.eventId);
  const id = parseId(req.params.id);

  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  if (!id) {
    res.status(400).json({ success: false, error: "Invalid presented movie id" });
    return;
  }

  const activeEventId = await getActiveEventId();
  if (activeEventId !== eventId) {
    res.status(409).json({ success: false, error: "Presented movie status can only be changed for the active event" });
    return;
  }

  if (await hasSpinningRaffle(eventId)) {
    res.status(409).json({ success: false, error: "Cannot change presented movie status while a raffle is spinning" });
    return;
  }

  const existing = await db
    .selectFrom(presentedMovieTable)
    .selectAll()
    .where(presentedMovieColumns.id, "=", id)
    .where(presentedMovieColumns.eventId, "=", eventId)
    .executeTakeFirst();

  if (!existing) {
    res.status(404).json({ success: false, error: "Presented movie not found" });
    return;
  }

  if (existing.status !== expectedStatus) {
    res.status(409).json({
      success: false,
      error: `Movie status must be ${expectedStatus} before it can be set to ${nextStatus}`,
    });
    return;
  }

  await db
    .updateTable(presentedMovieTable)
    .set({
      status: nextStatus,
      ...(nextStatus === PresentedMovieStatus.ENDED && { ended_at: new Date().toISOString() }),
    })
    .where(presentedMovieColumns.id, "=", id)
    .execute();

  const output = await loadPresentedMovieOutput(db, eventId, id);

  if (!output) {
    res.status(500).json({ success: false, error: "Failed to load updated movie" });
    return;
  }

  logger.info(`Updated presented movie id=${id} status=${nextStatus} for active event=${eventId}`);
  await broadcastRaffleEvent(eventId, LiveRaffleStreamEvent.PRESENTED_MOVIE_UPDATED, await getLiveRaffleState(eventId));

  res.status(200).json({ success: true, data: output });
}

export async function acceptPresentedMovie(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  const eventId = parseId(req.params.eventId);
  const id = parseId(req.params.id);

  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  if (!id) {
    res.status(400).json({ success: false, error: "Invalid presented movie id" });
    return;
  }

  if (await hasSpinningRaffle(eventId)) {
    res.status(409).json({ success: false, error: "Cannot accept a movie while a raffle is spinning" });
    return;
  }

  const result = await db.transaction().execute(async (trx) => {
    const executor = trx as unknown as DbExecutor;
    const activeEventId = await getActiveEventId(executor);

    if (activeEventId !== eventId) {
      return { status: 409 as const, error: "Presented movie status can only be changed for the active event" };
    }

    const existing = await executor
      .selectFrom(presentedMovieTable)
      .selectAll()
      .where(presentedMovieColumns.id, "=", id)
      .where(presentedMovieColumns.eventId, "=", eventId)
      .executeTakeFirst();

    if (!existing) return { status: 404 as const, error: "Presented movie not found" };

    if (existing.status !== PresentedMovieStatus.RAFFLED) {
      return {
        status: 409 as const,
        error: `Movie status must be ${PresentedMovieStatus.RAFFLED} before it can be set to ${PresentedMovieStatus.ACCEPTED}`,
      };
    }

    const submission = await executor
      .selectFrom(movieSubmissionTable)
      .select(movieSubmissionColumns.userId)
      .where(movieSubmissionColumns.id, "=", existing.movie_submission_id)
      .executeTakeFirst();

    if (!submission) return { status: 404 as const, error: "Movie submission not found" };

    const updatedUser = await executor
      .updateTable(userTable)
      .set({ [userCols.raffleTickets]: 0 })
      .where(userCols.id, "=", submission.user_id)
      .where(userCols.raffleTickets, ">", 0)
      .returning(userCols.id)
      .executeTakeFirst();

    if (!updatedUser) {
      return { status: 409 as const, error: "Submitter has no raffle tickets left" };
    }

    await executor
      .updateTable(presentedMovieTable)
      .set({ status: PresentedMovieStatus.ACCEPTED })
      .where(presentedMovieColumns.id, "=", id)
      .execute();

    const output = await loadPresentedMovieOutput(executor, eventId, id);
    if (!output) return { status: 500 as const, error: "Failed to load updated movie" };

    logger.info(`Accepted presented movie id=${id} for active event=${eventId}; cleared raffle tickets from user id=${submission.user_id}`);

    return { status: 200 as const, data: output };
  });

  if ("error" in result) {
    res.status(result.status).json({ success: false, error: result.error });
    return;
  }

  await broadcastRaffleEvent(eventId, LiveRaffleStreamEvent.PRESENTED_MOVIE_UPDATED, await getLiveRaffleState(eventId));

  try {
    await sendNotificationToEventParticipants(eventId, {
      title: "Movie accepted",
      body: `The next movie has been accepted: ${result.data.movie.title}.`,
      url: "/raffle",
      tag: `movie-accepted-${eventId}`,
    });
  } catch (err) {
    logger.warn(`Failed to send movie acceptance push notifications for event=${eventId}: ${(err as Error).message}`);
  }

  res.status(200).json({ success: true, data: result.data });
}

export async function deletePresentedMovie(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  const eventId = parseId(req.params.eventId);
  const id = parseId(req.params.id);

  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  if (!id) {
    res.status(400).json({ success: false, error: "Invalid presented movie id" });
    return;
  }

  if (await hasSpinningRaffle(eventId)) {
    res.status(409).json({ success: false, error: "Cannot delete a presented movie while a raffle is spinning" });
    return;
  }

  const result = await db.transaction().execute(async (trx) => {
    const executor = trx as unknown as DbExecutor;
    const activeEventId = await getActiveEventId(executor);

    if (activeEventId !== eventId) {
      return { status: 409 as const, error: "Presented movies can only be deleted from the active event" };
    }

    const existing = await loadPresentedMovieOutput(executor, eventId, id);
    if (!existing) return { status: 404 as const, error: "Presented movie not found" };

    await executor
      .deleteFrom(movieRatingTable)
      .where(movieRatingColumns.presentedMovieId, "=", id)
      .execute();

    await executor
      .updateTable(raffleSessionTable)
      .set({
        [raffleSessionColumns.presentedMovieId]: null,
        [raffleSessionColumns.updatedAt]: new Date().toISOString(),
      })
      .where(raffleSessionColumns.presentedMovieId, "=", id)
      .execute();

    await executor
      .deleteFrom(presentedMovieTable)
      .where(presentedMovieColumns.id, "=", id)
      .where(presentedMovieColumns.eventId, "=", eventId)
      .execute();

    logger.info(`Deleted presented movie id=${id} for active event=${eventId}`);

    return { status: 200 as const, data: existing };
  });

  if ("error" in result) {
    res.status(result.status).json({ success: false, error: result.error });
    return;
  }

  await broadcastRaffleEvent(eventId, LiveRaffleStreamEvent.PRESENTED_MOVIE_UPDATED, await getLiveRaffleState(eventId));

  res.status(200).json({ success: true, data: result.data });
}

export async function startPresentedMovieViewing(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  await updatePresentedMovieStatus(req, res, PresentedMovieStatus.ACCEPTED, PresentedMovieStatus.VIEWING);
}

export async function endPresentedMovieViewing(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  await updatePresentedMovieStatus(req, res, PresentedMovieStatus.VIEWING, PresentedMovieStatus.ENDED);
}
