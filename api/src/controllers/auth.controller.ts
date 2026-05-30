import type { Request, Response } from "express";
import jwt from "jsonwebtoken"
import crypto from "node:crypto"
import { config } from "../config"
import { verifyPassword } from "../utils/password.js";

import {
  generateAccessToken,
  generateRefreshToken
} from "../utils/jwt.js";

import {
  loginRequestSchema,
  LoginResponse
} from "@umf/shared/auth";

import { Role } from "@umf/shared/users"

import { db } from "../db/db.js";

//login with password
export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body;

  //todo bruteforce/login attempts check

  const user = await db.selectFrom("users")
    .where("username", "=", username)
    .selectAll()
    .executeTakeFirst();

  if (!user) {
    res.status(401).json({
      errors: [{ path: [], message: "Invalid credentials" }],
    });
    return;
  }

  if (!verifyPassword(password, user.password_salt, user.password_hash)) {
    res.status(401).json({
      errors: [{ path: [], message: "Invalid credentials" }],
    });
    return;
  }

  const role = user.is_admin ? Role.ADMIN : Role.USER;

  const response: LoginResponse = {
    accessToken: generateAccessToken({userId: user.id, role: role}),
    refreshToken: generateRefreshToken({userId: user.id, role: role}),
    user: {
      id: user.id,
      username: user.username,
      role: role
    }
  };

  res.json(response);
};

