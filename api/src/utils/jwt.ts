import jwt, { SignOptions } from "jsonwebtoken";
import crypto from "node:crypto";
import { config } from "../config.js";
import { UserAccessToken, UserAuthRefresh } from "@umf/shared/users";
import { db } from "../db/db.js";

export const generateAccessToken = (payload: UserAccessToken) => {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: "1m",
    //expiresIn: config.jwtExpirary as SignOptions["expiresIn"],
  });
};

export const generateRefreshToken = async (payload: UserAuthRefresh) => {
  const token = crypto.randomBytes(40).toString("hex");
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDay()+config.jwtRefreshExpiraryDays);
  await db
    .insertInto("refresh_tokens")
    .values({
      user_id: payload.userId,
      expires_at: expiresAt.toISOString(),
      refresh_token: token,
    })
    .execute();
  return token;
};

export const verifyAccessToken = (token: string) => {
  return jwt.verify(token, config.jwtSecret) as UserAccessToken;
};
