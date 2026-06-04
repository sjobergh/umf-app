
//users
export const userTable = "users";
export const userCols = {
    id: "id",
    realname: "realname",
    username: "username",
    passwordHash: "password_hash",
    passwordSalt: "password_salt",
    signInToken: "sign_in_token",
    role: "role"
} as const;

//users
export const refreshTokenTable = "refresh_tokens";
export const refreshTokenColumns = {
    id: "id",
    userId: "user_id",
    refreshToken: "refresh_token",
    expiresAt: "expires_at",
} as const;
