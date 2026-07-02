import { randomUUID } from "node:crypto";
import { LiveRaffleStatus, LiveRaffleStreamEvent, PresentedMovieStatus, type LiveRaffleCandidate, type LiveRaffleSession, type LiveRaffleState, type PresentedMovieOutput } from "@umf/shared/events";
import type { Response } from "express";

import { db } from "../db/db.js";
import {
  eventColumns,
  eventTable,
  movieSubmissionColumns,
  movieSubmissionTable,
  presentedMovieColumns,
  presentedMovieTable,
  raffleSessionColumns,
  raffleSessionTable,
  userCols,
  userTable,
} from "../db/schema.js";
import type { NewPresentedMovie, NewRaffleSession, RaffleSession } from "../db/types.js";
import { logger } from "../utils/logger.js";

type DbExecutor = typeof db;
type Status = (typeof PresentedMovieStatus)[keyof typeof PresentedMovieStatus];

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

type CandidateRow = {
  movie_submission_id: number;
  title: string;
  format: string | null;
  duration_minutes: number | null;
  user_id: number;
  realname: string;
  username: string;
  raffle_tickets: number;
};

const DEFAULT_RAFFLE_DURATION_MS = 9000;
const MIN_SPIN_COUNT = 5;
const SPIN_VARIATION = 3;
const WHEEL_GRADIENT_START_DEG = -90;
const completionTimers = new Map<string, ReturnType<typeof setTimeout>>();
type RaffleClient = { res: Response; canSeeMovieNames: boolean };
const raffleClients = new Map<number, Set<RaffleClient>>();

function serializeNullableDate(value: Date | string | null): string | null {
  if (value === null) return null;
  return value instanceof Date ? value.toISOString() : value;
}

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

function parseCandidates(json: string): LiveRaffleCandidate[] {
  try {
    const parsed = JSON.parse(json) as LiveRaffleCandidate[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function toLiveRaffleSession(row: RaffleSession): LiveRaffleSession {
  return {
    id: row.id,
    eventId: row.event_id,
    status: Object.values(LiveRaffleStatus).includes(row.status as LiveRaffleStatus)
      ? (row.status as LiveRaffleStatus)
      : LiveRaffleStatus.COMPLETED,
    startedAt: serializeNullableDate(row.started_at) ?? "",
    revealAt: serializeNullableDate(row.reveal_at) ?? "",
    durationMs: row.duration_ms,
    candidates: parseCandidates(row.candidates_json),
    winnerMovieSubmissionId: row.winner_movie_submission_id,
    finalRotationDeg: row.final_rotation_deg,
    presentedMovieId: row.presented_movie_id,
  };
}

function isMovieNameVisible(movie: PresentedMovieOutput): boolean {
  return movie.status !== PresentedMovieStatus.RAFFLED;
}

function redactedPresentedMovie(movie: PresentedMovieOutput): PresentedMovieOutput {
  if (isMovieNameVisible(movie)) return movie;

  return {
    ...movie,
    movieSubmissionId: 0,
    movie: {
      ...movie.movie,
      id: 0,
      title: "Movie pending acceptance",
      imdbId: null,
      format: null,
      durationMinutes: null,
      thumbnailUrl: null,
      thumbnailMimeType: null,
      thumbnailSizeBytes: null,
      thumbnailSource: null,
      thumbnailUpdatedAt: null,
    },
  };
}

export function redactLiveRaffleState(state: LiveRaffleState): LiveRaffleState {
  const visibleMoviesBySubmissionId = new Map(
    state.presentedMovies
      .filter(isMovieNameVisible)
      .map((movie) => [movie.movieSubmissionId, movie.movie] as const),
  );
  const winnerIndex = state.session?.candidates.findIndex(
    (candidate) => candidate.movieSubmissionId === state.session?.winnerMovieSubmissionId,
  ) ?? -1;

  return {
    session: state.session
      ? {
          ...state.session,
          winnerMovieSubmissionId: winnerIndex >= 0 ? winnerIndex + 1 : 0,
          candidates: state.session.candidates.map((candidate, index) => {
            const visibleMovie = visibleMoviesBySubmissionId.get(candidate.movieSubmissionId);
            return {
              ...candidate,
              movieSubmissionId: index + 1,
              title: visibleMovie?.title ?? `Movie #${index + 1}`,
              format: visibleMovie?.format ?? null,
              durationMinutes: visibleMovie?.durationMinutes ?? null,
            };
          }),
        }
      : null,
    currentMovie: state.currentMovie ? redactedPresentedMovie(state.currentMovie) : null,
    presentedMovies: state.presentedMovies.map(redactedPresentedMovie),
  };
}

function liveRaffleStateForAudience(state: LiveRaffleState, canSeeMovieNames: boolean): LiveRaffleState {
  return canSeeMovieNames ? state : redactLiveRaffleState(state);
}

function raffleEventDataForAudience(data: unknown, canSeeMovieNames: boolean): unknown {
  if (canSeeMovieNames) return data;
  if (
    data &&
    typeof data === "object" &&
    "session" in data &&
    "currentMovie" in data &&
    "presentedMovies" in data
  ) {
    return redactLiveRaffleState(data as LiveRaffleState);
  }

  return data;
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

async function getLatestRaffleSession(executor: DbExecutor, eventId: number): Promise<RaffleSession | undefined> {
  return executor
    .selectFrom(raffleSessionTable)
    .selectAll()
    .where(raffleSessionColumns.eventId, "=", eventId)
    .orderBy(raffleSessionColumns.createdAt, "desc")
    .executeTakeFirst();
}

async function getActiveSpinningRaffleSession(executor: DbExecutor, eventId: number): Promise<RaffleSession | undefined> {
  return executor
    .selectFrom(raffleSessionTable)
    .selectAll()
    .where(raffleSessionColumns.eventId, "=", eventId)
    .where(raffleSessionColumns.status, "=", LiveRaffleStatus.SPINNING)
    .orderBy(raffleSessionColumns.createdAt, "desc")
    .executeTakeFirst();
}

async function loadCandidates(
  executor: DbExecutor,
  eventId: number,
  excludedMovieSubmissionId?: number,
): Promise<LiveRaffleCandidate[]> {
  const rows = await executor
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
      `${movieSubmissionTable}.${movieSubmissionColumns.id} as movie_submission_id`,
      `${movieSubmissionTable}.${movieSubmissionColumns.title} as title`,
      `${movieSubmissionTable}.${movieSubmissionColumns.format} as format`,
      `${movieSubmissionTable}.${movieSubmissionColumns.durationMinutes} as duration_minutes`,
      `${movieSubmissionTable}.${movieSubmissionColumns.userId} as user_id`,
      `${userTable}.${userCols.realname} as realname`,
      `${userTable}.${userCols.username} as username`,
      `${userTable}.${userCols.raffleTickets} as raffle_tickets`,
    ])
    .where(`${movieSubmissionTable}.${movieSubmissionColumns.eventId}`, "=", eventId)
    .where(`${presentedMovieTable}.${presentedMovieColumns.id}`, "is", null)
    .where(`${userTable}.${userCols.raffleTickets}`, ">", 0)
    .$if(Boolean(excludedMovieSubmissionId), (qb) =>
      qb.where(`${movieSubmissionTable}.${movieSubmissionColumns.id}`, "!=", excludedMovieSubmissionId ?? 0),
    )
    .orderBy(`${movieSubmissionTable}.${movieSubmissionColumns.id}`, "asc")
    .execute() as CandidateRow[];

  return rows.map((row) => ({
    movieSubmissionId: row.movie_submission_id,
    title: row.title,
    format: row.format,
    durationMinutes: row.duration_minutes,
    userId: row.user_id,
    submitterName: row.realname || row.username,
    raffleTickets: row.raffle_tickets,
  }));
}

function pickWinner(candidates: LiveRaffleCandidate[]): LiveRaffleCandidate | null {
  const totalTickets = candidates.reduce((sum, candidate) => sum + candidate.raffleTickets, 0);
  if (totalTickets <= 0) return null;

  const winningTicket = Math.floor(Math.random() * totalTickets) + 1;
  let cumulativeTickets = 0;
  return candidates.find((candidate) => {
    cumulativeTickets += candidate.raffleTickets;
    return winningTicket <= cumulativeTickets;
  }) ?? null;
}

function normalizeDegrees(value: number): number {
  return ((value % 360) + 360) % 360;
}

function calculateFinalRotation(candidates: LiveRaffleCandidate[], winnerMovieSubmissionId: number): number {
  const totalTickets = candidates.reduce((sum, candidate) => sum + candidate.raffleTickets, 0);
  let cumulativeDegrees = 0;
  const winner = candidates.find((candidate) => candidate.movieSubmissionId === winnerMovieSubmissionId);
  if (!winner || totalTickets <= 0) return MIN_SPIN_COUNT * 360;

  for (const candidate of candidates) {
    const sweep = (candidate.raffleTickets / totalTickets) * 360;
    if (candidate.movieSubmissionId === winnerMovieSubmissionId) {
      const center = cumulativeDegrees + sweep / 2;
      // The UI wheel uses `conic-gradient(from -90deg, ...)`; include that visual offset
      // so the fixed top pointer lands in the middle of the winning segment, not on an edge.
      const landingRotation = normalizeDegrees(-(WHEEL_GRADIENT_START_DEG + center));
      const spins = MIN_SPIN_COUNT + Math.floor(Math.random() * SPIN_VARIATION);
      return spins * 360 + landingRotation;
    }
    cumulativeDegrees += sweep;
  }

  return MIN_SPIN_COUNT * 360;
}

async function insertRaffledPresentedMovie(
  executor: DbExecutor,
  eventId: number,
  movieSubmissionId: number,
): Promise<PresentedMovieOutput> {
  const currentMax = await executor
    .selectFrom(presentedMovieTable)
    .select((eb) => eb.fn.max<number>(presentedMovieColumns.presentedOrder).as("maxOrder"))
    .where(presentedMovieColumns.eventId, "=", eventId)
    .executeTakeFirst();

  const presentedMovieData: NewPresentedMovie = {
    event_id: eventId,
    movie_submission_id: movieSubmissionId,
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
  return output;
}

export async function completeDueRaffleSession(eventId: number): Promise<LiveRaffleSession | null> {
  const completed = await db.transaction().execute(async (trx) => {
    const executor = trx as unknown as DbExecutor;
    const session = await getActiveSpinningRaffleSession(executor, eventId);
    if (!session) return null;

    const revealTime = new Date(serializeNullableDate(session.reveal_at) ?? session.reveal_at).getTime();
    if (Number.isNaN(revealTime) || revealTime > Date.now()) return null;

    let presentedMovieId = session.presented_movie_id;
    if (!presentedMovieId) {
      const currentMovie = await getCurrentPresentedMovie(executor, eventId);
      if (currentMovie) {
        throw new Error("Cannot complete raffle while another movie is current");
      }
      const presentedMovie = await insertRaffledPresentedMovie(executor, eventId, session.winner_movie_submission_id);
      presentedMovieId = presentedMovie.id;
    }

    await executor
      .updateTable(raffleSessionTable)
      .set({
        [raffleSessionColumns.status]: LiveRaffleStatus.COMPLETED,
        [raffleSessionColumns.presentedMovieId]: presentedMovieId,
        [raffleSessionColumns.updatedAt]: new Date().toISOString(),
      })
      .where(raffleSessionColumns.id, "=", session.id)
      .execute();

    const updated = await executor
      .selectFrom(raffleSessionTable)
      .selectAll()
      .where(raffleSessionColumns.id, "=", session.id)
      .executeTakeFirst();

    return updated ? toLiveRaffleSession(updated) : null;
  });

  if (completed) {
    completionTimers.delete(completed.id);
    logger.info(`Completed live raffle session id=${completed.id} for event=${eventId}`);
    await broadcastRaffleEvent(eventId, LiveRaffleStreamEvent.COMPLETED, await getLiveRaffleState(eventId));
  }

  return completed;
}

function scheduleCompletion(session: LiveRaffleSession): void {
  if (session.status !== LiveRaffleStatus.SPINNING) return;
  if (completionTimers.has(session.id)) return;

  const delay = Math.max(new Date(session.revealAt).getTime() - Date.now(), 0);
  const timer = setTimeout(() => {
    void completeDueRaffleSession(session.eventId).catch((err) => {
      logger.error(`Failed to complete live raffle session id=${session.id}:`, err);
      completionTimers.delete(session.id);
    });
  }, delay);
  completionTimers.set(session.id, timer);
}

export async function hasSpinningRaffle(eventId: number): Promise<boolean> {
  await completeDueRaffleSession(eventId);
  return Boolean(await getActiveSpinningRaffleSession(db, eventId));
}

export async function startLiveRaffleSession(
  eventId: number,
  { reRaffle = false }: { reRaffle?: boolean } = {},
): Promise<LiveRaffleSession> {
  const session = await db.transaction().execute(async (trx) => {
    const executor = trx as unknown as DbExecutor;
    const activeEvent = await executor
      .selectFrom(eventTable)
      .select(eventColumns.id)
      .where(eventColumns.active, "=", 1)
      .executeTakeFirst();

    if (activeEvent?.id !== eventId) {
      return { status: 409 as const, error: "Live raffles can only be started for the active event" };
    }

    const spinning = await getActiveSpinningRaffleSession(executor, eventId);
    if (spinning) return { status: 409 as const, error: "A raffle is already spinning" };

    const currentMovie = await getCurrentPresentedMovie(executor, eventId);
    if (!reRaffle && currentMovie) {
      return { status: 409 as const, error: "Latest presented movie has not ended" };
    }
    if (reRaffle && (!currentMovie || currentMovie.status !== PresentedMovieStatus.RAFFLED)) {
      return { status: 409 as const, error: "Only the current raffled movie can be re-raffled" };
    }

    const excludedMovieSubmissionId = reRaffle && currentMovie
      ? currentMovie.movie_submission_id
      : undefined;
    const candidates = await loadCandidates(executor, eventId, excludedMovieSubmissionId);
    const winner = pickWinner(candidates);
    if (!winner) {
      return { status: 409 as const, error: reRaffle
        ? "No other eligible movie submissions with raffle tickets available"
        : "No eligible unpresented movie submissions with raffle tickets available" };
    }

    if (reRaffle && currentMovie) {
      await executor
        .updateTable(raffleSessionTable)
        .set({
          [raffleSessionColumns.presentedMovieId]: null,
          [raffleSessionColumns.updatedAt]: new Date().toISOString(),
        })
        .where(raffleSessionColumns.presentedMovieId, "=", currentMovie.id)
        .execute();

      await executor
        .deleteFrom(presentedMovieTable)
        .where(presentedMovieColumns.id, "=", currentMovie.id)
        .execute();
    }

    const startedAt = new Date();
    const revealAt = new Date(startedAt.getTime() + DEFAULT_RAFFLE_DURATION_MS);
    const now = startedAt.toISOString();
    const raffleSessionData: NewRaffleSession = {
      id: randomUUID(),
      event_id: eventId,
      status: LiveRaffleStatus.SPINNING,
      started_at: now,
      reveal_at: revealAt.toISOString(),
      duration_ms: DEFAULT_RAFFLE_DURATION_MS,
      candidates_json: JSON.stringify(candidates),
      winner_movie_submission_id: winner.movieSubmissionId,
      final_rotation_deg: calculateFinalRotation(candidates, winner.movieSubmissionId),
      presented_movie_id: null,
      created_at: now,
      updated_at: now,
    };

    const inserted = await executor
      .insertInto(raffleSessionTable)
      .values(raffleSessionData)
      .returningAll()
      .executeTakeFirst();

    if (!inserted) throw new Error("Failed to create raffle session");
    return { status: 201 as const, data: toLiveRaffleSession(inserted) };
  });

  if ("error" in session) {
    const err = new Error(session.error) as Error & { status?: number };
    err.status = session.status;
    throw err;
  }

  scheduleCompletion(session.data);
  logger.info(`Started live raffle session id=${session.data.id} for event=${eventId}`);
  await broadcastRaffleEvent(eventId, LiveRaffleStreamEvent.STARTED, await getLiveRaffleState(eventId));
  return session.data;
}

export async function getLiveRaffleState(eventId: number): Promise<LiveRaffleState> {
  await completeDueRaffleSession(eventId);

  const [latestSessionRow, presentedMovieRows] = await Promise.all([
    getLatestRaffleSession(db, eventId),
    presentedMovieSelectQuery(db, eventId)
      .orderBy(`${presentedMovieTable}.${presentedMovieColumns.presentedOrder}`, "asc")
      .execute() as Promise<PresentedMovieRow[]>,
  ]);

  const presentedMovies = presentedMovieRows.map(toPresentedMovieOutput);
  const currentMovie = presentedMovies.find((movie) => movie.status !== PresentedMovieStatus.ENDED) ?? null;
  const session = latestSessionRow ? toLiveRaffleSession(latestSessionRow) : null;
  if (session) scheduleCompletion(session);

  return { session, currentMovie, presentedMovies };
}

export async function getLiveRaffleStateForAudience(
  eventId: number,
  canSeeMovieNames: boolean,
): Promise<LiveRaffleState> {
  return liveRaffleStateForAudience(await getLiveRaffleState(eventId), canSeeMovieNames);
}

export async function eventExists(eventId: number): Promise<boolean> {
  const event = await db
    .selectFrom(eventTable)
    .select(eventColumns.id)
    .where(eventColumns.id, "=", eventId)
    .executeTakeFirst();

  return Boolean(event);
}

export function writeRaffleSseEvent(res: Response, event: LiveRaffleStreamEvent, data: unknown): void {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

export function addRaffleClient(eventId: number, res: Response, canSeeMovieNames: boolean): () => void {
  const clients = raffleClients.get(eventId) ?? new Set<RaffleClient>();
  const client = { res, canSeeMovieNames };
  clients.add(client);
  raffleClients.set(eventId, clients);

  const heartbeat = setInterval(() => {
    res.write(`: heartbeat ${Date.now()}\n\n`);
  }, 25000);

  return () => {
    clearInterval(heartbeat);
    clients.delete(client);
    if (clients.size === 0) raffleClients.delete(eventId);
  };
}

export async function broadcastRaffleEvent(
  eventId: number,
  event: LiveRaffleStreamEvent,
  data: unknown,
): Promise<void> {
  const clients = raffleClients.get(eventId);
  if (!clients || clients.size === 0) return;

  for (const client of clients) {
    writeRaffleSseEvent(client.res, event, raffleEventDataForAudience(data, client.canSeeMovieNames));
  }
}
