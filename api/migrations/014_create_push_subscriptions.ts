import { Kysely } from "kysely";
import {
  pushSubscriptionColumns,
  pushSubscriptionTable,
  userCols,
  userTable,
} from "../src/db/schema.js";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable(pushSubscriptionTable)
    .addColumn(pushSubscriptionColumns.id, "integer", (col) => col.primaryKey())
    .addColumn(pushSubscriptionColumns.userId, "integer", (col) =>
      col.notNull().references(`${userTable}.${userCols.id}`).onDelete("cascade"),
    )
    .addColumn(pushSubscriptionColumns.endpoint, "text", (col) => col.notNull().unique())
    .addColumn(pushSubscriptionColumns.p256dh, "text", (col) => col.notNull())
    .addColumn(pushSubscriptionColumns.auth, "text", (col) => col.notNull())
    .addColumn(pushSubscriptionColumns.userAgent, "text")
    .addColumn(pushSubscriptionColumns.createdAt, "text", (col) => col.notNull())
    .addColumn(pushSubscriptionColumns.updatedAt, "text", (col) => col.notNull())
    .addColumn(pushSubscriptionColumns.lastUsedAt, "text")
    .addColumn(pushSubscriptionColumns.disabledAt, "text")
    .execute();

  await db.schema
    .createIndex("push_subscriptions_user_active_idx")
    .on(pushSubscriptionTable)
    .columns([pushSubscriptionColumns.userId, pushSubscriptionColumns.disabledAt])
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable(pushSubscriptionTable).execute();
}
