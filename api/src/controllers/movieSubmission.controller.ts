import type { MovieSubmissionOutput } from "@umf/shared/events";
import { Role } from "@umf/shared/users";
import type { Response } from "express";

import { db } from "../db/db.js";
import { config } from "../config.js";
import {
  eventColumns,
  eventTable,
  movieSubmissionColumns,
  movieSubmissionTable,
  userCols,
  userTable,
} from "../db/schema.js";
import type { NewMovieSubmission, UpdateMovieSubmission } from "../db/types.js";
import type { AuthRequest } from "../middleware/authenticate.js";
import {
  deleteMovieThumbnail,
  movieThumbnailExists,
  normalizeMovieThumbnailMimeType,
  resolveMovieThumbnailPath,
  saveMovieThumbnail,
} from "../services/movieThumbnailStorage.js";
import { logger } from "../utils/logger.js";

function parseId(value: unknown): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function isSqliteForeignKeyConstraintError(error: unknown): boolean {
  return error instanceof Error && error.message.includes("FOREIGN KEY constraint failed");
}

function isSqliteUniqueConstraintError(error: unknown): boolean {
  return error instanceof Error && error.message.includes("UNIQUE constraint failed");
}

function isAdmin(req: AuthRequest): boolean {
  return req.auth?.role === Role.ADMIN;
}

function getAuthenticatedUserId(req: AuthRequest): number | null {
  return req.auth?.userId ?? null;
}

function nullableString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

function nullablePositiveInteger(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const numericValue = typeof value === "string" ? Number(value.trim()) : Number(value);
  return Number.isInteger(numericValue) && numericValue > 0 ? numericValue : null;
}

function serializeNullableDate(value: Date | string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  return value instanceof Date ? value.toISOString() : value;
}

function thumbnailUrl(submission: { id: number; event_id: number; thumbnail_path?: string | null }): string | null {
  return submission.thumbnail_path
    ? `/api/events/${submission.event_id}/movie-submissions/${submission.id}/thumbnail`
    : null;
}

function toMovieSubmissionOutput(submission: {
  id: number;
  event_id: number;
  user_id: number;
  title: string;
  imdb_id: string | null;
  format: string | null;
  duration_minutes: number | null;
  thumbnail_path?: string | null;
  thumbnail_mime_type?: string | null;
  thumbnail_size_bytes?: number | null;
  thumbnail_source?: string | null;
  thumbnail_updated_at?: Date | string | null;
}): MovieSubmissionOutput {
  return {
    id: submission.id,
    eventId: submission.event_id,
    userId: submission.user_id,
    title: submission.title,
    imdbId: submission.imdb_id,
    format: submission.format,
    durationMinutes: submission.duration_minutes,
    thumbnailUrl: thumbnailUrl(submission),
    thumbnailMimeType: submission.thumbnail_mime_type ?? null,
    thumbnailSizeBytes: submission.thumbnail_size_bytes ?? null,
    thumbnailSource: submission.thumbnail_source ?? null,
    thumbnailUpdatedAt: serializeNullableDate(submission.thumbnail_updated_at),
  };
}

async function eventExists(eventId: number): Promise<boolean> {
  const event = await db
    .selectFrom(eventTable)
    .select(eventColumns.id)
    .where(eventColumns.id, "=", eventId)
    .executeTakeFirst();

  return Boolean(event);
}

async function getEventEditState(eventId: number): Promise<{ id: number; ongoing: 0 | 1 } | null> {
  const event = await db
    .selectFrom(eventTable)
    .select([eventColumns.id, eventColumns.ongoing])
    .where(eventColumns.id, "=", eventId)
    .executeTakeFirst();

  return event ?? null;
}

function isEventLockedForUser(req: AuthRequest, event: { ongoing: 0 | 1 }): boolean {
  return event.ongoing === 1 && !isAdmin(req);
}

async function userExists(userId: number): Promise<boolean> {
  const user = await db
    .selectFrom(userTable)
    .select(userCols.id)
    .where(userCols.id, "=", userId)
    .executeTakeFirst();

  return Boolean(user);
}

function canManageSubmission(req: AuthRequest, submission: { user_id: number }): boolean {
  const authenticatedUserId = getAuthenticatedUserId(req);
  return Boolean(authenticatedUserId && (isAdmin(req) || submission.user_id === authenticatedUserId));
}

export async function getAllMovieSubmissions(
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

  const userId = req.query.userId ? parseId(String(req.query.userId)) : null;

  if (req.query.userId && !userId) {
    res.status(400).json({ success: false, error: "Invalid user id" });
    return;
  }

  let query = db
    .selectFrom(movieSubmissionTable)
    .selectAll()
    .where(movieSubmissionColumns.eventId, "=", eventId);

  if (userId) {
    query = query.where(movieSubmissionColumns.userId, "=", userId);
  }

  const submissions = await query.orderBy(movieSubmissionColumns.id, "desc").execute();

  res.status(200).json({
    success: true,
    data: submissions.map(toMovieSubmissionOutput),
  });
}

export async function getMovieSubmissionById(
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
    res.status(400).json({ success: false, error: "Invalid movie submission id" });
    return;
  }

  const submission = await db
    .selectFrom(movieSubmissionTable)
    .selectAll()
    .where(movieSubmissionColumns.eventId, "=", eventId)
    .where(movieSubmissionColumns.id, "=", id)
    .executeTakeFirst();

  if (!submission) {
    res.status(404).json({ success: false, error: "Movie submission not found" });
    return;
  }

  res.status(200).json({
    success: true,
    data: toMovieSubmissionOutput(submission),
  });
}

export async function createMovieSubmission(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  const eventId = parseId(req.params.eventId);
  const authenticatedUserId = getAuthenticatedUserId(req);

  if (!eventId) {
    res.status(400).json({ success: false, error: "Valid eventId is required" });
    return;
  }

  if (!authenticatedUserId) {
    res.status(401).json({ success: false, error: "Authentication required" });
    return;
  }

  const title = nullableString(req.body.title);
  if (!title) {
    res.status(400).json({ success: false, error: "Movie title is required" });
    return;
  }

  const durationMinutes = nullablePositiveInteger(req.body.durationMinutes);
  if (
    Object.hasOwn(req.body, "durationMinutes") &&
    req.body.durationMinutes !== null &&
    req.body.durationMinutes !== undefined &&
    req.body.durationMinutes !== "" &&
    !durationMinutes
  ) {
    res.status(400).json({ success: false, error: "Duration minutes must be a positive integer" });
    return;
  }

  const requestedUserId =
    isAdmin(req) && req.body.userId ? parseId(String(req.body.userId)) : authenticatedUserId;

  if (!requestedUserId) {
    res.status(400).json({ success: false, error: "Invalid userId" });
    return;
  }

  const event = await getEventEditState(eventId);
  if (!event) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }

  if (isEventLockedForUser(req, event)) {
    res.status(403).json({ success: false, error: "Event is ongoing; movie submission changes are closed" });
    return;
  }

  if (!(await userExists(requestedUserId))) {
    res.status(404).json({ success: false, error: "User not found" });
    return;
  }

  const submissionData: NewMovieSubmission = {
    event_id: eventId,
    user_id: requestedUserId,
    title,
    imdb_id: nullableString(req.body.imdbId),
    format: nullableString(req.body.format),
    duration_minutes: durationMinutes,
  };

  try {
    const submission = await db
      .insertInto(movieSubmissionTable)
      .values(submissionData)
      .returningAll()
      .executeTakeFirst();

    if (!submission) {
      res.status(500).json({ success: false, error: "Failed to create movie submission" });
      return;
    }

    logger.info(
      `Created movie submission id=${submission.id} for event=${eventId}, user=${requestedUserId}`,
    );

    res.status(201).json({
      success: true,
      data: toMovieSubmissionOutput(submission),
    });
  } catch (error) {
    if (isSqliteForeignKeyConstraintError(error)) {
      res.status(400).json({ success: false, error: "Invalid eventId or userId" });
      return;
    }

    if (isSqliteUniqueConstraintError(error)) {
      const existing = await db
        .selectFrom(movieSubmissionTable)
        .select(movieSubmissionColumns.id)
        .where(movieSubmissionColumns.eventId, "=", eventId)
        .where(movieSubmissionColumns.userId, "=", requestedUserId)
        .executeTakeFirst();

      res.status(409).json({
        success: false,
        error: existing
          ? `User already has a movie submission for this event. Update submission ${existing.id} instead.`
          : "User already has a movie submission for this event.",
      });
      return;
    }

    throw error;
  }
}

export async function updateMovieSubmission(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  const eventId = parseId(req.params.eventId);
  const id = parseId(req.params.id);
  const authenticatedUserId = getAuthenticatedUserId(req);

  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  if (!id) {
    res.status(400).json({ success: false, error: "Invalid movie submission id" });
    return;
  }

  if (!authenticatedUserId) {
    res.status(401).json({ success: false, error: "Authentication required" });
    return;
  }

  const existing = await db
    .selectFrom(movieSubmissionTable)
    .selectAll()
    .where(movieSubmissionColumns.eventId, "=", eventId)
    .where(movieSubmissionColumns.id, "=", id)
    .executeTakeFirst();

  if (!existing) {
    res.status(404).json({ success: false, error: "Movie submission not found" });
    return;
  }

  if (!isAdmin(req) && existing.user_id !== authenticatedUserId) {
    res.status(403).json({ success: false, error: "Forbidden" });
    return;
  }

  const event = await getEventEditState(eventId);
  if (!event) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }

  if (isEventLockedForUser(req, event)) {
    res.status(403).json({ success: false, error: "Event is ongoing; movie submission changes are closed" });
    return;
  }

  const userId = req.body.userId ? parseId(String(req.body.userId)) : null;

  if (req.body.userId && !userId) {
    res.status(400).json({ success: false, error: "Invalid userId" });
    return;
  }

  if (userId && !isAdmin(req)) {
    res.status(403).json({ success: false, error: "Only admins can reassign submissions" });
    return;
  }

  const title = Object.hasOwn(req.body, "title") ? nullableString(req.body.title) : undefined;
  if (Object.hasOwn(req.body, "title") && !title) {
    res.status(400).json({ success: false, error: "Movie title is required" });
    return;
  }

  const durationMinutes = nullablePositiveInteger(req.body.durationMinutes);
  if (
    Object.hasOwn(req.body, "durationMinutes") &&
    req.body.durationMinutes !== null &&
    req.body.durationMinutes !== undefined &&
    req.body.durationMinutes !== "" &&
    !durationMinutes
  ) {
    res.status(400).json({ success: false, error: "Duration minutes must be a positive integer" });
    return;
  }

  const submissionData: UpdateMovieSubmission = {
    ...(userId && { user_id: userId }),
    ...(title && { title }),
    ...(Object.hasOwn(req.body, "imdbId") && { imdb_id: nullableString(req.body.imdbId) }),
    ...(Object.hasOwn(req.body, "format") && { format: nullableString(req.body.format) }),
    ...(Object.hasOwn(req.body, "durationMinutes") && { duration_minutes: durationMinutes }),
  };

  if (Object.keys(submissionData).length === 0) {
    res.status(400).json({ success: false, error: "No valid fields to update" });
    return;
  }

  try {
    const submission = await db
      .updateTable(movieSubmissionTable)
      .set(submissionData)
      .where(movieSubmissionColumns.eventId, "=", eventId)
      .where(movieSubmissionColumns.id, "=", id)
      .returningAll()
      .executeTakeFirst();

    if (!submission) {
      res.status(500).json({ success: false, error: "Failed to update movie submission" });
      return;
    }

    logger.info(`Updated movie submission id=${id} for event=${eventId}`);

    res.status(200).json({
      success: true,
      data: toMovieSubmissionOutput(submission),
    });
  } catch (error) {
    if (isSqliteForeignKeyConstraintError(error)) {
      res.status(400).json({ success: false, error: "Invalid eventId or userId" });
      return;
    }

    if (isSqliteUniqueConstraintError(error)) {
      res.status(409).json({
        success: false,
        error: "Target user already has a movie submission for this event.",
      });
      return;
    }

    throw error;
  }
}

export async function getMovieSubmissionThumbnail(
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
    res.status(400).json({ success: false, error: "Invalid movie submission id" });
    return;
  }

  const submission = await db
    .selectFrom(movieSubmissionTable)
    .selectAll()
    .where(movieSubmissionColumns.eventId, "=", eventId)
    .where(movieSubmissionColumns.id, "=", id)
    .executeTakeFirst();

  if (!submission) {
    res.status(404).json({ success: false, error: "Movie submission not found" });
    return;
  }

  if (!submission.thumbnail_path) {
    res.status(404).json({ success: false, error: "Movie submission thumbnail not found" });
    return;
  }

  const absolutePath = resolveMovieThumbnailPath(submission.thumbnail_path);
  if (!absolutePath || !(await movieThumbnailExists(submission.thumbnail_path))) {
    res.status(404).json({ success: false, error: "Movie submission thumbnail not found" });
    return;
  }

  res.setHeader("Content-Type", submission.thumbnail_mime_type ?? "application/octet-stream");
  res.setHeader("Cache-Control", "private, max-age=3600");
  res.sendFile(absolutePath, (error) => {
    if (error) {
      logger.warn(`Failed to send movie submission thumbnail id=${id}: ${error.message}`);
      if (!res.headersSent) {
        res.status(500).json({ success: false, error: "Failed to read movie submission thumbnail" });
      }
    }
  });
}

export async function uploadMovieSubmissionThumbnail(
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
    res.status(400).json({ success: false, error: "Invalid movie submission id" });
    return;
  }

  const authenticatedUserId = getAuthenticatedUserId(req);
  if (!authenticatedUserId) {
    res.status(401).json({ success: false, error: "Authentication required" });
    return;
  }

  const submission = await db
    .selectFrom(movieSubmissionTable)
    .selectAll()
    .where(movieSubmissionColumns.eventId, "=", eventId)
    .where(movieSubmissionColumns.id, "=", id)
    .executeTakeFirst();

  if (!submission) {
    res.status(404).json({ success: false, error: "Movie submission not found" });
    return;
  }

  if (!isAdmin(req)) {
    res.status(403).json({ success: false, error: "Only admins can upload thumbnails" });
    return;
  }

  const mimeType = normalizeMovieThumbnailMimeType(req.headers["content-type"]);
  if (!mimeType) {
    res.status(415).json({ success: false, error: "Unsupported thumbnail content type" });
    return;
  }

  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    res.status(400).json({ success: false, error: "Thumbnail image body is required" });
    return;
  }

  if (req.body.length > config.maxMovieThumbnailBytes) {
    res.status(413).json({ success: false, error: "Thumbnail image is too large" });
    return;
  }

  const saved = await saveMovieThumbnail(req.body, mimeType);

  try {
    const updated = await db
      .updateTable(movieSubmissionTable)
      .set({
        thumbnail_path: saved.path,
        thumbnail_mime_type: mimeType,
        thumbnail_size_bytes: saved.sizeBytes,
        thumbnail_source: "upload",
        thumbnail_updated_at: new Date().toISOString(),
      })
      .where(movieSubmissionColumns.eventId, "=", eventId)
      .where(movieSubmissionColumns.id, "=", id)
      .returningAll()
      .executeTakeFirst();

    if (!updated) {
      await deleteMovieThumbnail(saved.path);
      res.status(500).json({ success: false, error: "Failed to save movie submission thumbnail" });
      return;
    }

    await deleteMovieThumbnail(submission.thumbnail_path).catch((error: unknown) => {
      logger.warn(`Failed to delete replaced movie submission thumbnail id=${id}: ${String(error)}`);
    });

    logger.info(`Uploaded movie submission thumbnail id=${id} for event=${eventId}`);

    res.status(200).json({
      success: true,
      data: toMovieSubmissionOutput(updated),
    });
  } catch (error) {
    await deleteMovieThumbnail(saved.path).catch(() => undefined);
    throw error;
  }
}

export async function deleteMovieSubmissionThumbnail(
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
    res.status(400).json({ success: false, error: "Invalid movie submission id" });
    return;
  }

  const authenticatedUserId = getAuthenticatedUserId(req);
  if (!authenticatedUserId) {
    res.status(401).json({ success: false, error: "Authentication required" });
    return;
  }

  const submission = await db
    .selectFrom(movieSubmissionTable)
    .selectAll()
    .where(movieSubmissionColumns.eventId, "=", eventId)
    .where(movieSubmissionColumns.id, "=", id)
    .executeTakeFirst();

  if (!submission) {
    res.status(404).json({ success: false, error: "Movie submission not found" });
    return;
  }

  if (!canManageSubmission(req, submission)) {
    res.status(403).json({ success: false, error: "Forbidden" });
    return;
  }

  const event = await getEventEditState(eventId);
  if (!event) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }

  if (isEventLockedForUser(req, event)) {
    res.status(403).json({ success: false, error: "Event is ongoing; movie submission changes are closed" });
    return;
  }

  const updated = await db
    .updateTable(movieSubmissionTable)
    .set({
      thumbnail_path: null,
      thumbnail_mime_type: null,
      thumbnail_size_bytes: null,
      thumbnail_source: null,
      thumbnail_updated_at: null,
    })
    .where(movieSubmissionColumns.eventId, "=", eventId)
    .where(movieSubmissionColumns.id, "=", id)
    .returningAll()
    .executeTakeFirst();

  if (!updated) {
    res.status(500).json({ success: false, error: "Failed to delete movie submission thumbnail" });
    return;
  }

  await deleteMovieThumbnail(submission.thumbnail_path).catch((error: unknown) => {
    logger.warn(`Failed to delete movie submission thumbnail id=${id}: ${String(error)}`);
  });

  logger.info(`Deleted movie submission thumbnail id=${id} for event=${eventId}`);

  res.status(200).json({
    success: true,
    data: toMovieSubmissionOutput(updated),
  });
}

export async function deleteMovieSubmission(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  const eventId = parseId(req.params.eventId);
  const id = parseId(req.params.id);
  const authenticatedUserId = getAuthenticatedUserId(req);

  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  if (!id) {
    res.status(400).json({ success: false, error: "Invalid movie submission id" });
    return;
  }

  if (!authenticatedUserId) {
    res.status(401).json({ success: false, error: "Authentication required" });
    return;
  }

  const existing = await db
    .selectFrom(movieSubmissionTable)
    .selectAll()
    .where(movieSubmissionColumns.eventId, "=", eventId)
    .where(movieSubmissionColumns.id, "=", id)
    .executeTakeFirst();

  if (!existing) {
    res.status(404).json({ success: false, error: "Movie submission not found" });
    return;
  }

  if (!isAdmin(req) && existing.user_id !== authenticatedUserId) {
    res.status(403).json({ success: false, error: "Forbidden" });
    return;
  }

  const event = await getEventEditState(eventId);
  if (!event) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }

  if (isEventLockedForUser(req, event)) {
    res.status(403).json({ success: false, error: "Event is ongoing; movie submission changes are closed" });
    return;
  }

  await db
    .deleteFrom(movieSubmissionTable)
    .where(movieSubmissionColumns.eventId, "=", eventId)
    .where(movieSubmissionColumns.id, "=", id)
    .execute();

  await deleteMovieThumbnail(existing.thumbnail_path).catch((error: unknown) => {
    logger.warn(`Failed to delete movie submission thumbnail id=${id}: ${String(error)}`);
  });

  logger.info(`Deleted movie submission id=${id} for event=${eventId}`);

  res.status(200).json({
    success: true,
    data: toMovieSubmissionOutput(existing),
  });
}
