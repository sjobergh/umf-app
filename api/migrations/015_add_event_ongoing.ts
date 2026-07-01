import { Kysely } from "kysely";
import { eventColumns, eventTable } from "../src/db/schema.js";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable(eventTable)
    .addColumn(eventColumns.ongoing, "integer", (col) => col.notNull().defaultTo(0))
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable(eventTable)
    .dropColumn(eventColumns.ongoing)
    .execute();
}
