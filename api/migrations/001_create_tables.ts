import { Kysely, sql } from 'kysely'
import {
  userTable, userCols,
  refreshTokenTable,refreshTokenColumns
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
    .addColumn(userCols.role, "text")
    .execute()

  await db.schema
    .createTable(refreshTokenTable)
    .addColumn(refreshTokenColumns.id , 'integer', (col) => col.primaryKey())
    .addColumn(refreshTokenColumns.userId, 'integer', (col) =>
      col.notNull().references(`${userTable}.${userCols.id}`)
    )
    .addColumn(refreshTokenColumns.refreshToken, 'text', (col) => col.notNull())
    .addColumn(refreshTokenColumns.expiresAt, 'text', (col) => col.notNull())
    .execute()
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable(userTable).execute()
  await db.schema.dropTable(refreshTokenTable).execute()
}
