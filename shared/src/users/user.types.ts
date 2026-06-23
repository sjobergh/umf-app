
export enum Role {
  USER = "user",
  STAFF = "staff",
  ADMIN = "admin"
}

export interface UserAuth {
  userId: number,
  username: string,
  role: Role,
  raffleTickets: number,
}

// Used as jwt payload; raffleTickets is intentionally fetched from the database.
export type UserAccessToken = Omit<UserAuth, "raffleTickets">;

export interface UserAuthRefresh {
  userId: number,
}

export type User = {
  id: number;
  username: string;
  role: Role;
  raffleTickets: number;
}
