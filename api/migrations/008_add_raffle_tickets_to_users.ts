import { Kysely } from "kysely";
import { userCols, userTable } from "../src/db/schema.js";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable(userTable)
    .addColumn(userCols.raffleTickets, "integer", (col) =>
      col.notNull().defaultTo(0),
    )
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable(userTable)
    .dropColumn(userCols.raffleTickets)
    .execute();
}
