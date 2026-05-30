import {
  ColumnType,
  Generated,
  Insertable,
  Selectable,
  Updateable,
} from 'kysely'

import {
  userTable, userCols
} from "./schema.js"

export interface Database {
  [userTable]: UserTable,
}

export interface UserTable {
  [userCols.id]: Generated<number>,
  [userCols.realname]: string,
  [userCols.username]: string,
  [userCols.passwordHash]: string,
  [userCols.passwordSalt]: string,
  [userCols.signInToken]: string,
  [userCols.isAdmin]: boolean,
}

export type User = Selectable<UserTable>
export type NewUser = Insertable<UserTable>
export type UserUpdate = Updateable<UserTable>

