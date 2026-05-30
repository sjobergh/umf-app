import { Kysely, sql } from 'kysely'
import {
  userTable, userCols
} from "../src/db/schema.js"

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable(userTable)
    .addColumn(userCols.id, 'integer', (col) => col.primaryKey())
    .addColumn(userCols.realname, 'text', (col) => col.notNull())
    .addColumn(userCols.username, 'text', (col) => col.notNull())
    .addColumn(userCols.passwordHash, 'text')
    .addColumn(userCols.passwordSalt, 'text')
    .addColumn(userCols.signInToken, 'text')
    .addColumn(userCols.isAdmin, "boolean")
    .execute()

}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable(userTable).execute()
}
