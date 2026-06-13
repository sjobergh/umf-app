import {
  ColumnType,
  Generated,
  Insertable,
  Selectable,
  Updateable,
} from 'kysely'

import {
  userTable, userCols,
  refreshTokenTable, refreshTokenColumns
} from "./schema.js"

export interface Database {
  [userTable]: UserTable,
  [refreshTokenTable]: RefreshTokenTable,
}

export interface UserTable {
  [userCols.id]: Generated<number>,
  [userCols.realname]: string,
  [userCols.username]: string,
  [userCols.passwordHash]: string,
  [userCols.passwordSalt]: string,
  [userCols.signInToken]: string | null,
  [userCols.role]: string,
}

export type User = Selectable<UserTable>
export type NewUser = Insertable<UserTable>
export type UserUpdate = Updateable<UserTable>

export interface RefreshTokenTable {
  [refreshTokenColumns.id]: Generated<number>,
  [refreshTokenColumns.userId]: number,
  [refreshTokenColumns.refreshToken]: string,
  [refreshTokenColumns.expiresAt]: ColumnType<Date, string, string>,
}

export type RefreshToken = Selectable<RefreshTokenTable>
export type NewRefreshToken = Insertable<RefreshTokenTable>
