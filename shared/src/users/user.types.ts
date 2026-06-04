
export enum Role {
  USER = "user",
  ADMIN = "admin"
}

//Used as jwt payload
export interface UserAuth {
  userId: number,
  role: Role
}

export interface UserAuthRefresh {
  userId: number,
}

export type User = {
  id: number;
  username: string;
  role: Role;
}
