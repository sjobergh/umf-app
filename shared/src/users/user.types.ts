
export enum Role {
  USER = "user",
  ADMIN = "admin"
}

//Used as jwt payload
export interface AuthUser {
  userId: number,
  role: Role
}
