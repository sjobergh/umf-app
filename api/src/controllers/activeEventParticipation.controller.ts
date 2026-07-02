import type {
  ActiveEventParticipationStatus,
  EventAttendantOutput,
  EventOutput,
  EventParticipationInput,
  MovieSubmissionOutput,
} from "@umf/shared/events";
import { Role } from "@umf/shared/users";
import type { Response } from "express";

import { db } from "../db/db.js";
import {
  eventAttendantColumns,
  eventAttendantTable,
  eventColumns,
  eventTable,
  movieSubmissionColumns,
  movieSubmissionTable,
} from "../db/schema.js";
import type { NewEventAttendant, UpdateEventAttendant } from "../db/types.js";
import type { AuthRequest } from "../middleware/authenticate.js";

function serializeDate(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function toEventOutput(event: {
  id: number;
  name: string;
  description: string | null;
  start_date: Date | string;
  end_date: Date | string;
  active: 0 | 1;
  ongoing: 0 | 1;
}): EventOutput {
  return {
    id: event.id,
    name: event.name,
    description: event.description,
    startDate: serializeDate(event.start_date),
    endDate: serializeDate(event.end_date),
    active: Boolean(event.active),
    ongoing: Boolean(event.ongoing),
  };
}

function parseParticipatingDays(value: string | null | undefined): string[] {
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((day): day is string => typeof day === "string") : [];
  } catch {
    return [];
  }
}

function toEventAttendantOutput(attendant: {
  id: number;
  event_id: number;
  user_id: number;
  attendance: string | null;
  participating_days: string;
  food_participation: string | null;
}): EventAttendantOutput {
  return {
    id: attendant.id,
    eventId: attendant.event_id,
    userId: attendant.user_id,
    attendance: attendant.attendance,
    participatingDays: parseParticipatingDays(attendant.participating_days),
    foodParticipation: attendant.food_participation,
  };
}

function serializeNullableDate(value: Date | string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  return value instanceof Date ? value.toISOString() : value;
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
    thumbnailUrl: submission.thumbnail_path
      ? `/api/events/${submission.event_id}/movie-submissions/${submission.id}/thumbnail`
      : null,
    thumbnailMimeType: submission.thumbnail_mime_type ?? null,
    thumbnailSizeBytes: submission.thumbnail_size_bytes ?? null,
    thumbnailSource: submission.thumbnail_source ?? null,
    thumbnailUpdatedAt: serializeNullableDate(submission.thumbnail_updated_at),
  };
}

async function getActiveEvent() {
  return db
    .selectFrom(eventTable)
    .selectAll()
    .where(eventColumns.active, "=", 1)
    .executeTakeFirst();
}

async function getStatusForUser(userId: number): Promise<ActiveEventParticipationStatus | null> {
  const event = await getActiveEvent();
  if (!event) return null;

  const [participation, movieSubmissions] = await Promise.all([
    db
      .selectFrom(eventAttendantTable)
      .selectAll()
      .where(eventAttendantColumns.eventId, "=", event.id)
      .where(eventAttendantColumns.userId, "=", userId)
      .executeTakeFirst(),
    db
      .selectFrom(movieSubmissionTable)
      .selectAll()
      .where(movieSubmissionColumns.eventId, "=", event.id)
      .where(movieSubmissionColumns.userId, "=", userId)
      .orderBy(movieSubmissionColumns.id, "desc")
      .execute(),
  ]);

  return {
    event: toEventOutput(event),
    participation: participation ? toEventAttendantOutput(participation) : null,
    movieSubmissions: movieSubmissions.map(toMovieSubmissionOutput),
  };
}

function getAuthenticatedUserId(req: AuthRequest): number | null {
  return req.auth?.userId ?? null;
}

function isAdmin(req: AuthRequest): boolean {
  return req.auth?.role === Role.ADMIN;
}

function normalizeNullableString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

function parseParticipationInput(body: unknown): EventParticipationInput | null {
  if (!body || typeof body !== "object") return null;
  const data = body as Record<string, unknown>;
  if (!Array.isArray(data.participatingDays)) return null;

  const participatingDays = data.participatingDays
    .filter((day): day is string => typeof day === "string")
    .map((day) => day.trim())
    .filter(Boolean);

  if (participatingDays.length === 0) return null;

  return {
    attendance: normalizeNullableString(data.attendance),
    participatingDays,
    foodParticipation: normalizeNullableString(data.foodParticipation),
  };
}

export async function getActiveEventParticipationStatus(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  if (!userId) {
    res.status(401).json({ success: false, error: "Authentication required" });
    return;
  }

  res.status(200).json({
    success: true,
    data: await getStatusForUser(userId),
  });
}

export async function upsertActiveEventParticipation(
  req: AuthRequest,
  res: Response,
): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  if (!userId) {
    res.status(401).json({ success: false, error: "Authentication required" });
    return;
  }

  const event = await getActiveEvent();
  if (!event) {
    res.status(404).json({ success: false, error: "No active event" });
    return;
  }

  if (event.ongoing === 1 && !isAdmin(req)) {
    res.status(403).json({ success: false, error: "Active event is ongoing; participation changes are closed" });
    return;
  }

  const input = parseParticipationInput(req.body);
  if (!input) {
    res.status(400).json({
      success: false,
      error: "Participation details and at least one participating day are required",
    });
    return;
  }

  const data: NewEventAttendant | UpdateEventAttendant = {
    event_id: event.id,
    user_id: userId,
    attendance: input.attendance ?? null,
    participating_days: JSON.stringify(input.participatingDays),
    food_participation: input.foodParticipation ?? null,
  };

  const existing = await db
    .selectFrom(eventAttendantTable)
    .select(eventAttendantColumns.id)
    .where(eventAttendantColumns.eventId, "=", event.id)
    .where(eventAttendantColumns.userId, "=", userId)
    .executeTakeFirst();

  const participation = existing
    ? await db
        .updateTable(eventAttendantTable)
        .set(data)
        .where(eventAttendantColumns.id, "=", existing.id)
        .returningAll()
        .executeTakeFirst()
    : await db
        .insertInto(eventAttendantTable)
        .values(data as NewEventAttendant)
        .returningAll()
        .executeTakeFirst();

  if (!participation) {
    res.status(500).json({ success: false, error: "Failed to save participation" });
    return;
  }

  res.status(existing ? 200 : 201).json({
    success: true,
    data: toEventAttendantOutput(participation),
  });
}
