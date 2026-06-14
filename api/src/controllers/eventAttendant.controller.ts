import type { EventAttendantOutput } from "@umf/shared/events";
import type { Request, Response } from "express";

import { db } from "../db/db.js";
import {
  eventAttendantColumns,
  eventAttendantTable,
  eventColumns,
  eventTable,
  userCols,
  userTable,
} from "../db/schema.js";
import type { NewEventAttendant, UpdateEventAttendant } from "../db/types.js";
import { logger } from "../utils/logger.js";

function parseId(value: unknown): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function isSqliteForeignKeyConstraintError(error: unknown): boolean {
  return error instanceof Error && error.message.includes("FOREIGN KEY constraint failed");
}

function toEventAttendantOutput(attendant: {
  id: number;
  event_id: number;
  user_id: number;
  attendance: string | null;
}): EventAttendantOutput {
  return {
    id: attendant.id,
    eventId: attendant.event_id,
    userId: attendant.user_id,
    attendance: attendant.attendance,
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

async function userExists(userId: number): Promise<boolean> {
  const user = await db
    .selectFrom(userTable)
    .select(userCols.id)
    .where(userCols.id, "=", userId)
    .executeTakeFirst();

  return Boolean(user);
}

export async function getAllEventAttendants(
  req: Request,
  res: Response,
): Promise<void> {
  const eventId = req.query.eventId ? parseId(String(req.query.eventId)) : null;
  const userId = req.query.userId ? parseId(String(req.query.userId)) : null;

  if (req.query.eventId && !eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  if (req.query.userId && !userId) {
    res.status(400).json({ success: false, error: "Invalid user id" });
    return;
  }

  let query = db.selectFrom(eventAttendantTable).selectAll();

  if (eventId) {
    query = query.where(eventAttendantColumns.eventId, "=", eventId);
  }

  if (userId) {
    query = query.where(eventAttendantColumns.userId, "=", userId);
  }

  const attendants = await query.orderBy(eventAttendantColumns.id, "desc").execute();

  res.status(200).json({
    success: true,
    data: attendants.map(toEventAttendantOutput),
  });
}

export async function getEventAttendantById(
  req: Request,
  res: Response,
): Promise<void> {
  const id = parseId(req.params.id);

  if (!id) {
    res.status(400).json({ success: false, error: "Invalid event attendant id" });
    return;
  }

  const attendant = await db
    .selectFrom(eventAttendantTable)
    .selectAll()
    .where(eventAttendantColumns.id, "=", id)
    .executeTakeFirst();

  if (!attendant) {
    res.status(404).json({ success: false, error: "Event attendant not found" });
    return;
  }

  res.status(200).json({
    success: true,
    data: toEventAttendantOutput(attendant),
  });
}

export async function createEventAttendant(
  req: Request,
  res: Response,
): Promise<void> {
  const eventId = parseId(String(req.body.eventId));
  const userId = parseId(String(req.body.userId));
  const attendance = req.body.attendance;

  if (!eventId) {
    res.status(400).json({ success: false, error: "Valid eventId is required" });
    return;
  }

  if (!userId) {
    res.status(400).json({ success: false, error: "Valid userId is required" });
    return;
  }

  if (!(await eventExists(eventId))) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }

  if (!(await userExists(userId))) {
    res.status(404).json({ success: false, error: "User not found" });
    return;
  }

  const attendantData: NewEventAttendant = {
    event_id: eventId,
    user_id: userId,
    attendance: typeof attendance === "string" ? attendance : null,
  };

  try {
    const attendant = await db
      .insertInto(eventAttendantTable)
      .values(attendantData)
      .returningAll()
      .executeTakeFirst();

    if (!attendant) {
      res
        .status(500)
        .json({ success: false, error: "Failed to create event attendant" });
      return;
    }

    logger.info(
      `Created event attendant id=${attendant.id} for event=${eventId}, user=${userId}`,
    );

    res.status(201).json({
      success: true,
      data: toEventAttendantOutput(attendant),
    });
  } catch (error) {
    if (isSqliteForeignKeyConstraintError(error)) {
      res.status(400).json({ success: false, error: "Invalid eventId or userId" });
      return;
    }

    throw error;
  }
}

export async function updateEventAttendant(
  req: Request,
  res: Response,
): Promise<void> {
  const id = parseId(req.params.id);

  if (!id) {
    res.status(400).json({ success: false, error: "Invalid event attendant id" });
    return;
  }

  const existing = await db
    .selectFrom(eventAttendantTable)
    .select(eventAttendantColumns.id)
    .where(eventAttendantColumns.id, "=", id)
    .executeTakeFirst();

  if (!existing) {
    res.status(404).json({ success: false, error: "Event attendant not found" });
    return;
  }

  const eventId = req.body.eventId ? parseId(String(req.body.eventId)) : null;
  const userId = req.body.userId ? parseId(String(req.body.userId)) : null;
  const attendance = req.body.attendance;

  if (req.body.eventId && !eventId) {
    res.status(400).json({ success: false, error: "Invalid eventId" });
    return;
  }

  if (req.body.userId && !userId) {
    res.status(400).json({ success: false, error: "Invalid userId" });
    return;
  }

  const attendantData: UpdateEventAttendant = {
    ...(eventId && { event_id: eventId }),
    ...(userId && { user_id: userId }),
    ...(attendance === null || typeof attendance === "string" ? { attendance } : {}),
  };

  if (Object.keys(attendantData).length === 0) {
    res.status(400).json({ success: false, error: "No valid fields to update" });
    return;
  }

  try {
    const attendant = await db
      .updateTable(eventAttendantTable)
      .set(attendantData)
      .where(eventAttendantColumns.id, "=", id)
      .returningAll()
      .executeTakeFirst();

    if (!attendant) {
      res
        .status(500)
        .json({ success: false, error: "Failed to update event attendant" });
      return;
    }

    logger.info(`Updated event attendant id=${id}`);

    res.status(200).json({
      success: true,
      data: toEventAttendantOutput(attendant),
    });
  } catch (error) {
    if (isSqliteForeignKeyConstraintError(error)) {
      res.status(400).json({ success: false, error: "Invalid eventId or userId" });
      return;
    }

    throw error;
  }
}

export async function deleteEventAttendant(
  req: Request,
  res: Response,
): Promise<void> {
  const id = parseId(req.params.id);

  if (!id) {
    res.status(400).json({ success: false, error: "Invalid event attendant id" });
    return;
  }

  const existing = await db
    .selectFrom(eventAttendantTable)
    .selectAll()
    .where(eventAttendantColumns.id, "=", id)
    .executeTakeFirst();

  if (!existing) {
    res.status(404).json({ success: false, error: "Event attendant not found" });
    return;
  }

  await db
    .deleteFrom(eventAttendantTable)
    .where(eventAttendantColumns.id, "=", id)
    .execute();

  logger.info(`Deleted event attendant id=${id}`);

  res.status(200).json({
    success: true,
    data: toEventAttendantOutput(existing),
  });
}
