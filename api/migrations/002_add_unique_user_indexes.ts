import { Kysely } from "kysely";
import { userTable, userCols } from "../src/db/schema.js";

const usersUsernameUniqueIndex = "users_username_unique_idx";
const usersRealnameUniqueIndex = "users_realname_unique_idx";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createIndex(usersUsernameUniqueIndex)
    .on(userTable)
    .column(userCols.username)
    .unique()
    .execute();

  await db.schema
    .createIndex(usersRealnameUniqueIndex)
    .on(userTable)
    .column(userCols.realname)
    .unique()
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropIndex(usersRealnameUniqueIndex).execute();
  await db.schema.dropIndex(usersUsernameUniqueIndex).execute();
}
