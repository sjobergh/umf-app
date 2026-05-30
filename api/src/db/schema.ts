
//users
export const userTable = "users";
export const userCols = {
    id: "id",
    realname: "realname",
    username: "username",
    passwordHash: "password_hash",
    passwordSalt: "password_salt",
    signInToken: "sign_in_token",
    isAdmin: "is_admin"
} as const;
