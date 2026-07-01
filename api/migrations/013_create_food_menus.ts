import { Kysely } from "kysely";
import {
  eventColumns,
  eventTable,
  foodMenuColumns,
  foodMenuTable,
} from "../src/db/schema.js";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable(foodMenuTable)
    .addColumn(foodMenuColumns.id, "integer", (col) => col.primaryKey())
    .addColumn(foodMenuColumns.eventId, "integer", (col) =>
      col.notNull().references(`${eventTable}.${eventColumns.id}`),
    )
    .addColumn(foodMenuColumns.date, "text", (col) => col.notNull())
    .addColumn(foodMenuColumns.mealType, "text", (col) => col.notNull())
    .addColumn(foodMenuColumns.title, "text", (col) => col.notNull())
    .addColumn(foodMenuColumns.description, "text")
    .addColumn(foodMenuColumns.active, "integer", (col) => col.notNull().defaultTo(0))
    .addColumn(foodMenuColumns.createdAt, "text", (col) => col.notNull())
    .addColumn(foodMenuColumns.updatedAt, "text", (col) => col.notNull())
    .execute();

  await db.schema
    .createIndex("food_menus_event_date_meal_unique_idx")
    .on(foodMenuTable)
    .columns([foodMenuColumns.eventId, foodMenuColumns.date, foodMenuColumns.mealType])
    .unique()
    .execute();

  await db.schema
    .createIndex("food_menus_single_active_per_event_idx")
    .on(foodMenuTable)
    .column(foodMenuColumns.eventId)
    .unique()
    .where(foodMenuColumns.active, "=", 1)
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable(foodMenuTable).execute();
}
