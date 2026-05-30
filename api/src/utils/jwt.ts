// utils/jwt.ts
import jwt, { SignOptions } from "jsonwebtoken";
import { config } from "../config.js"
import { AuthUser } from "@umf/shared/users";

//export interface JwtPayload {
//  userId: string;
//  role: string;
//}

export const generateAccessToken = (payload: AuthUser) => {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpirary as SignOptions["expiresIn"]
  });
};

export const generateRefreshToken = (payload: AuthUser) => {
  return jwt.sign(payload, config.jwtRefreshSecret,{
    expiresIn: config.jwtRefreshExpirary as SignOptions["expiresIn"]
  });
};

export const verifyAccessToken = (token: string) => {
  return jwt.verify(token, config.jwtSecret) as AuthUser;
};

export const verifyRefreshToken = (token: string) => {
  return jwt.verify(token, config.jwtRefreshSecret) as AuthUser;
};
