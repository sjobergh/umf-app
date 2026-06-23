import type { Request, Response } from "express";
import { verifyPassword } from "../utils/password.js";
import { generateAccessToken, generateRefreshToken } from "../utils/jwt.js";
import {
  loginRequestSchema,
  LoginResponse,
  RefreshRequest,
  UserDetails,
} from "@umf/shared/auth";
import { Role } from "@umf/shared/users";
import { db } from "../db/db.js";
import { AuthRequest } from "../middleware/authenticate.js";

//login with password
export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body;

  //todo bruteforce/login attempts check

  const user = await db
    .selectFrom("users")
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

  const role = user.role == Role.ADMIN ? Role.ADMIN : Role.USER;
  const accessToken = generateAccessToken({ userId: user.id, username: user.username, role: role });
  const refreshToken = await generateRefreshToken({ userId: user.id });

  const response: LoginResponse = {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      username: user.username,
      role: role,
      raffleTickets: user.raffle_tickets,
    },
  };

  res.json(response);
};

export async function refresh(
  req: Request<{}, {}, RefreshRequest>,
  res: Response,
): Promise<void> {
  const token = req.body.token;

  const foundToken = await db
    .selectFrom("refresh_tokens")
    .where("refresh_token", "=", req.body.token)
    .selectAll()
    .executeTakeFirst();

  if (!foundToken) {
    res.status(401).json({
      errors: [{ path: [], message: "Invalid refresh token" }],
    });
    return;
  }

  await db
    .deleteFrom("refresh_tokens")
    .where("refresh_token", "=", token)
    .execute();

  if (foundToken.expires_at < new Date()) {
    res.status(401).json({
      errors: [{ path: [], message: "Invalid refresh token" }],
    });

    return;
  }

  const user = await db
    .selectFrom("users")
    .where("id", "=", foundToken.user_id)
    .select(["id", "username", "role", "raffle_tickets"])
    .executeTakeFirst();

  if (!user) {
    res.status(401).json({
      errors: [{ path: [], message: "User not found" }],
    });

    return;
  }

  const role = user.role == Role.ADMIN ? Role.ADMIN : Role.USER;
  const accessToken = generateAccessToken({ userId: user.id, username: user.username, role: role });
  const refreshToken = await generateRefreshToken({ userId: user.id });

  const response: LoginResponse = {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      username: user.username,
      role: role,
      raffleTickets: user.raffle_tickets,
    },
  };

  res.json(response);
}

export async function getMe (
  req: AuthRequest,
  res: Response) {
    if (!req.auth) {
      res.status(401).json({
        errors: [{ path: [], message: "Authentication required" }],
      });
      return;
    }

    const user = await db
      .selectFrom("users")
      .select(["id", "username", "role", "raffle_tickets"])
      .where("id", "=", req.auth.userId)
      .executeTakeFirst();

    if (!user) {
      res.status(401).json({
        errors: [{ path: [], message: "User not found" }],
      });
      return;
    }

    res.json({
      userId: user.id,
      username: user.username,
      role: user.role == Role.ADMIN ? Role.ADMIN : Role.USER,
      raffleTickets: user.raffle_tickets,
    });
};
