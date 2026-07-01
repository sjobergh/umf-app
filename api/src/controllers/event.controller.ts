import type { EventDeleteResponse, EventOutput } from "@umf/shared/events";
import type { Request, Response } from "express";

import { db } from "../db/db.js";
import { eventColumns, eventTable } from "../db/schema.js";
import type { NewEvent, UpdateEvent } from "../db/types.js";
import { logger } from "../utils/logger.js";

function parseId(value: unknown): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function isSqliteUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.message.includes("UNIQUE constraint failed") ||
      error.message.includes("events_single_active_idx"))
  );
}

function isSqliteForeignKeyConstraintError(error: unknown): boolean {
  return error instanceof Error && error.message.includes("FOREIGN KEY constraint failed");
}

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

export async function getAllEvents(req: Request, res: Response): Promise<void> {
  const events = await db
    .selectFrom(eventTable)
    .selectAll()
    .orderBy(eventColumns.startDate, "desc")
    .execute();

  res.status(200).json({
    success: true,
    data: events.map(toEventOutput),
  });
}

export async function getEventById(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);

  if (!id) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  const event = await db
    .selectFrom(eventTable)
    .selectAll()
    .where(eventColumns.id, "=", id)
    .executeTakeFirst();

  if (!event) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }

  res.status(200).json({
    success: true,
    data: toEventOutput(event),
  });
}

export async function createEvent(req: Request, res: Response): Promise<void> {
  const { name, description, startDate, endDate, active, ongoing } = req.body;

  if (typeof name !== "string" || name.trim().length === 0) {
    res.status(400).json({ success: false, error: "Event name is required" });
    return;
  }

  if (typeof startDate !== "string" || typeof endDate !== "string") {
    res.status(400).json({
      success: false,
      error: "startDate and endDate are required",
    });
    return;
  }

  if (ongoing === true && active !== true) {
    res.status(400).json({ success: false, error: "Only active events can be ongoing" });
    return;
  }

  const eventData: NewEvent = {
    name: name.trim(),
    description: typeof description === "string" ? description : null,
    start_date: startDate,
    end_date: endDate,
    active: active === true ? 1 : 0,
    ongoing: active === true && ongoing === true ? 1 : 0,
  };

  try {
    const event = await db
      .insertInto(eventTable)
      .values(eventData)
      .returningAll()
      .executeTakeFirst();

    if (!event) {
      res.status(500).json({ success: false, error: "Failed to create event" });
      return;
    }

    logger.info(`Created event "${event.name}" (id=${event.id})`);

    res.status(201).json({
      success: true,
      data: toEventOutput(event),
    });
  } catch (error) {
    if (isSqliteUniqueConstraintError(error)) {
      res.status(409).json({
        success: false,
        error: "Only one event can be active at a time",
      });
      return;
    }

    throw error;
  }
}

export async function updateEvent(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);

  if (!id) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  const existing = await db
    .selectFrom(eventTable)
    .select([eventColumns.id, eventColumns.active, eventColumns.ongoing])
    .where(eventColumns.id, "=", id)
    .executeTakeFirst();

  if (!existing) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }

  const { name, description, startDate, endDate, active, ongoing } = req.body;
  const nextActive = typeof active === "boolean" ? active : Boolean(existing.active);

  if (ongoing === true && !nextActive) {
    res.status(400).json({ success: false, error: "Only active events can be ongoing" });
    return;
  }

  const eventData: UpdateEvent = {
    ...(typeof name === "string" && { name: name.trim() }),
    ...(description === null || typeof description === "string"
      ? { description }
      : {}),
    ...(typeof startDate === "string" && { start_date: startDate }),
    ...(typeof endDate === "string" && { end_date: endDate }),
    ...(typeof active === "boolean" && { active: active ? 1 : 0 }),
    ...(typeof ongoing === "boolean" && { ongoing: ongoing ? 1 : 0 }),
    ...(active === false && { ongoing: 0 }),
  };

  if (Object.keys(eventData).length === 0) {
    res.status(400).json({ success: false, error: "No valid fields to update" });
    return;
  }

  try {
    const event = await db
      .updateTable(eventTable)
      .set(eventData)
      .where(eventColumns.id, "=", id)
      .returningAll()
      .executeTakeFirst();

    if (!event) {
      res.status(500).json({ success: false, error: "Failed to update event" });
      return;
    }

    logger.info(`Updated event "${event.name}" (id=${event.id})`);

    res.status(200).json({
      success: true,
      data: toEventOutput(event),
    });
  } catch (error) {
    if (isSqliteUniqueConstraintError(error)) {
      res.status(409).json({
        success: false,
        error: "Only one event can be active at a time",
      });
      return;
    }

    throw error;
  }
}

export async function deleteEvent(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);

  if (!id) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  const existing = await db
    .selectFrom(eventTable)
    .select([eventColumns.id, eventColumns.name])
    .where(eventColumns.id, "=", id)
    .executeTakeFirst();

  if (!existing) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }

  try {
    await db.deleteFrom(eventTable).where(eventColumns.id, "=", id).execute();

    logger.info(`Deleted event "${existing.name}" (id=${existing.id})`);

    const response: EventDeleteResponse = {
      success: true,
      data: existing,
    };

    res.status(200).json(response);
  } catch (error) {
    if (isSqliteForeignKeyConstraintError(error)) {
      res.status(409).json({
        success: false,
        error: "Cannot delete event with attendants or movie submissions",
      });
      return;
    }

    throw error;
  }
}
