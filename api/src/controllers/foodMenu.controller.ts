import type { FoodMenuOutput } from "@umf/shared/events";
import { foodMenuInputSchema, foodMenuUpdateSchema } from "@umf/shared/events";
import type { Response } from "express";

import { db } from "../db/db.js";
import {
  eventColumns,
  eventTable,
  foodMenuColumns,
  foodMenuTable,
} from "../db/schema.js";
import type { NewFoodMenu, UpdateFoodMenu } from "../db/types.js";
import type { AuthRequest } from "../middleware/authenticate.js";
import { logger } from "../utils/logger.js";

function parseId(value: unknown): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function serializeDate(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function toFoodMenuOutput(menu: {
  id: number;
  event_id: number;
  date: string;
  meal_type: string;
  title: string;
  description: string | null;
  active: 0 | 1;
  created_at: Date | string;
  updated_at: Date | string;
}): FoodMenuOutput {
  return {
    id: menu.id,
    eventId: menu.event_id,
    date: menu.date,
    mealType: menu.meal_type as FoodMenuOutput["mealType"],
    title: menu.title,
    description: menu.description,
    active: Boolean(menu.active),
    createdAt: serializeDate(menu.created_at),
    updatedAt: serializeDate(menu.updated_at),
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

function isSqliteUniqueConstraintError(error: unknown): boolean {
  return error instanceof Error && error.message.includes("UNIQUE constraint failed");
}

function isSqliteForeignKeyConstraintError(error: unknown): boolean {
  return error instanceof Error && error.message.includes("FOREIGN KEY constraint failed");
}

function validationMessage(error: unknown): string {
  if (!error || typeof error !== "object" || !("issues" in error)) {
    return "Invalid food menu data";
  }

  const issues = (error as { issues?: Array<{ message?: string }> }).issues;
  return issues?.[0]?.message ?? "Invalid food menu data";
}

export async function getAllFoodMenus(req: AuthRequest, res: Response): Promise<void> {
  const eventId = parseId(req.params.eventId);

  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  if (!(await eventExists(eventId))) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }

  const menus = await db
    .selectFrom(foodMenuTable)
    .selectAll()
    .where(foodMenuColumns.eventId, "=", eventId)
    .orderBy(foodMenuColumns.date, "asc")
    .orderBy(foodMenuColumns.id, "asc")
    .execute();

  res.status(200).json({
    success: true,
    data: menus.map(toFoodMenuOutput),
  });
}

export async function getActiveFoodMenu(req: AuthRequest, res: Response): Promise<void> {
  const eventId = parseId(req.params.eventId);

  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  if (!(await eventExists(eventId))) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }

  const menu = await db
    .selectFrom(foodMenuTable)
    .selectAll()
    .where(foodMenuColumns.eventId, "=", eventId)
    .where(foodMenuColumns.active, "=", 1)
    .executeTakeFirst();

  res.status(200).json({
    success: true,
    data: menu ? toFoodMenuOutput(menu) : null,
  });
}

export async function createFoodMenu(req: AuthRequest, res: Response): Promise<void> {
  const eventId = parseId(req.params.eventId);

  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  if (!(await eventExists(eventId))) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }

  const input = foodMenuInputSchema.safeParse(req.body);
  if (!input.success) {
    res.status(400).json({ success: false, error: validationMessage(input.error) });
    return;
  }

  const now = new Date().toISOString();
  const data: NewFoodMenu = {
    event_id: eventId,
    date: input.data.date.trim(),
    meal_type: input.data.mealType,
    title: input.data.title.trim(),
    description: input.data.description?.trim() || null,
    active: 0,
    created_at: now,
    updated_at: now,
  };

  try {
    const menu = await db.insertInto(foodMenuTable).values(data).returningAll().executeTakeFirst();

    if (!menu) {
      res.status(500).json({ success: false, error: "Failed to create food menu" });
      return;
    }

    logger.info(`Created food menu id=${menu.id} for event=${eventId}`);
    res.status(201).json({ success: true, data: toFoodMenuOutput(menu) });
  } catch (error) {
    if (isSqliteUniqueConstraintError(error)) {
      res.status(409).json({ success: false, error: "A menu already exists for this date and meal" });
      return;
    }

    if (isSqliteForeignKeyConstraintError(error)) {
      res.status(400).json({ success: false, error: "Invalid event id" });
      return;
    }

    throw error;
  }
}

export async function updateFoodMenu(req: AuthRequest, res: Response): Promise<void> {
  const eventId = parseId(req.params.eventId);
  const id = parseId(req.params.id);

  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  if (!id) {
    res.status(400).json({ success: false, error: "Invalid food menu id" });
    return;
  }

  const existing = await db
    .selectFrom(foodMenuTable)
    .select(foodMenuColumns.id)
    .where(foodMenuColumns.eventId, "=", eventId)
    .where(foodMenuColumns.id, "=", id)
    .executeTakeFirst();

  if (!existing) {
    res.status(404).json({ success: false, error: "Food menu not found" });
    return;
  }

  const input = foodMenuUpdateSchema.safeParse(req.body);
  if (!input.success) {
    res.status(400).json({ success: false, error: validationMessage(input.error) });
    return;
  }

  const data: UpdateFoodMenu = {
    ...(input.data.date !== undefined && { date: input.data.date.trim() }),
    ...(input.data.mealType !== undefined && { meal_type: input.data.mealType }),
    ...(input.data.title !== undefined && { title: input.data.title.trim() }),
    ...(Object.hasOwn(input.data, "description") && {
      description: input.data.description?.trim() || null,
    }),
    updated_at: new Date().toISOString(),
  };

  try {
    const menu = await db
      .updateTable(foodMenuTable)
      .set(data)
      .where(foodMenuColumns.eventId, "=", eventId)
      .where(foodMenuColumns.id, "=", id)
      .returningAll()
      .executeTakeFirst();

    if (!menu) {
      res.status(500).json({ success: false, error: "Failed to update food menu" });
      return;
    }

    logger.info(`Updated food menu id=${id} for event=${eventId}`);
    res.status(200).json({ success: true, data: toFoodMenuOutput(menu) });
  } catch (error) {
    if (isSqliteUniqueConstraintError(error)) {
      res.status(409).json({ success: false, error: "A menu already exists for this date and meal" });
      return;
    }

    throw error;
  }
}

export async function activateFoodMenu(req: AuthRequest, res: Response): Promise<void> {
  const eventId = parseId(req.params.eventId);
  const id = parseId(req.params.id);

  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  if (!id) {
    res.status(400).json({ success: false, error: "Invalid food menu id" });
    return;
  }

  const existing = await db
    .selectFrom(foodMenuTable)
    .select(foodMenuColumns.id)
    .where(foodMenuColumns.eventId, "=", eventId)
    .where(foodMenuColumns.id, "=", id)
    .executeTakeFirst();

  if (!existing) {
    res.status(404).json({ success: false, error: "Food menu not found" });
    return;
  }

  const now = new Date().toISOString();
  const menu = await db.transaction().execute(async (trx) => {
    await trx
      .updateTable(foodMenuTable)
      .set({ active: 0, updated_at: now })
      .where(foodMenuColumns.eventId, "=", eventId)
      .where(foodMenuColumns.active, "=", 1)
      .execute();

    return trx
      .updateTable(foodMenuTable)
      .set({ active: 1, updated_at: now })
      .where(foodMenuColumns.eventId, "=", eventId)
      .where(foodMenuColumns.id, "=", id)
      .returningAll()
      .executeTakeFirst();
  });

  if (!menu) {
    res.status(500).json({ success: false, error: "Failed to activate food menu" });
    return;
  }

  logger.info(`Activated food menu id=${id} for event=${eventId}`);
  res.status(200).json({ success: true, data: toFoodMenuOutput(menu) });
}

export async function deleteFoodMenu(req: AuthRequest, res: Response): Promise<void> {
  const eventId = parseId(req.params.eventId);
  const id = parseId(req.params.id);

  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  if (!id) {
    res.status(400).json({ success: false, error: "Invalid food menu id" });
    return;
  }

  const existing = await db
    .selectFrom(foodMenuTable)
    .selectAll()
    .where(foodMenuColumns.eventId, "=", eventId)
    .where(foodMenuColumns.id, "=", id)
    .executeTakeFirst();

  if (!existing) {
    res.status(404).json({ success: false, error: "Food menu not found" });
    return;
  }

  await db
    .deleteFrom(foodMenuTable)
    .where(foodMenuColumns.eventId, "=", eventId)
    .where(foodMenuColumns.id, "=", id)
    .execute();

  logger.info(`Deleted food menu id=${id} for event=${eventId}`);
  res.status(200).json({ success: true, data: toFoodMenuOutput(existing) });
}
