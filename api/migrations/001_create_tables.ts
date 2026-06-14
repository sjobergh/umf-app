import { Kysely } from "kysely";
import {
  userTable,
  userCols,
  refreshTokenTable,
  refreshTokenColumns,
  eventTable,
  eventColumns,
  eventAttendantTable,
  eventAttendantColumns,
  movieSubmissionTable,
  movieSubmissionColumns,
} from "../src/db/schema.js";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable(userTable)
    .addColumn(userCols.id, "integer", (col) => col.primaryKey())
    .addColumn(userCols.realname, "text", (col) => col.notNull())
    .addColumn(userCols.username, "text", (col) => col.notNull())
    .addColumn(userCols.passwordHash, "text")
    .addColumn(userCols.passwordSalt, "text")
    .addColumn(userCols.signInToken, "text")
    .addColumn(userCols.role, "text")
    .execute();

  await db.schema
    .createTable(refreshTokenTable)
    .addColumn(refreshTokenColumns.id, "integer", (col) => col.primaryKey())
    .addColumn(refreshTokenColumns.userId, "integer", (col) =>
      col.notNull().references(`${userTable}.${userCols.id}`),
    )
    .addColumn(refreshTokenColumns.refreshToken, "text", (col) => col.notNull())
    .addColumn(refreshTokenColumns.expiresAt, "text", (col) => col.notNull())
    .execute();

  await db.schema
    .createTable(eventTable)
    .addColumn(eventColumns.id, "integer", (col) => col.primaryKey())
    .addColumn(eventColumns.name, "text", (col) => col.notNull())
    .addColumn(eventColumns.description, "text")
    .addColumn(eventColumns.startDate, "text")
    .addColumn(eventColumns.endDate, "text")
    .addColumn(eventColumns.active, "boolean", (col) =>
      col.notNull().defaultTo(false),
    )
    .execute();

  await db.schema
    .createIndex("events_single_active_idx")
    .on(eventTable)
    .column(eventColumns.active)
    .unique()
    .where(eventColumns.active, "=", 1)
    .execute();

  await db.schema
    .createTable(eventAttendantTable)
    .addColumn(eventAttendantColumns.id, "integer", (col) => col.primaryKey())
    .addColumn(eventAttendantColumns.eventId, "integer", (col) =>
      col.notNull().references(`${eventTable}.${eventColumns.id}`),
    )
    .addColumn(eventAttendantColumns.userId, "integer", (col) =>
      col.notNull().references(`${userTable}.${userCols.id}`),
    )
    .addColumn(eventAttendantColumns.attendance, "text")
    .execute();

  await db.schema
    .createTable(movieSubmissionTable)
    .addColumn(movieSubmissionColumns.id, "integer", (col) => col.primaryKey())
    .addColumn(movieSubmissionColumns.eventId, "integer", (col) =>
      col.notNull().references(`${eventTable}.${eventColumns.id}`),
    )
    .addColumn(movieSubmissionColumns.userId, "integer", (col) =>
      col.notNull().references(`${userTable}.${userCols.id}`),
    )
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable(movieSubmissionTable).execute();
  await db.schema.dropTable(eventAttendantTable).execute();
  await db.schema.dropTable(eventTable).execute();
  await db.schema.dropTable(refreshTokenTable).execute();
  await db.schema.dropTable(userTable).execute();
}
