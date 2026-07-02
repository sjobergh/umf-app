import { Request, Response } from "express";
import { sql } from "kysely";
import { logger } from "../utils/logger.js";

import { db } from "../db/db.js";
import { hashPassword, makeSalt, magicToken } from "../utils/password.js";
import { generateAccessToken, generateRefreshToken } from "../utils/jwt.js";
import { AuthRequest } from "../middleware/authenticate.js";
import {
  Role,
  userCreateSchema,
  userUpdateSchema,
  userProfileUpdateSchema,
  raffleTicketOperationSchema,
  UserUpdateInput,
  UserProfileUpdateInput,
  UserProfileOutput,
  UserGetOutput,
  UserGetListOutput,
  UserCreateFullOutput,
  UserRegenerateSignInTokenOutput,
} from "@umf/shared/users";
import { FirstLoginRequest, FirstLoginResponse } from "@umf/shared/auth";

// Get all users with proper typing
export async function getAllUsers(_req: Request, res: Response): Promise<void> {
  const userRows = await db
    .selectFrom("users")
    .select(["id", "realname", "username", "role", "sign_in_token", "raffle_tickets"])
    .execute();

  const users: UserGetListOutput = userRows.map((u) => ({
    id: u.id,
    realname: u.realname,
    username: u.username,
    role: u.role as Role,
    raffleTickets: u.raffle_tickets,
    signInToken: u.sign_in_token!,
  }));

  res.status(200).json({
    success: true,
    data: users,
  });
}

// --- Active controller functions ---

export async function getProfile(req: AuthRequest, res: Response): Promise<void> {
  if (!req.auth) {
    res.status(401).json({
      errors: [{ path: [], message: "Authentication required" }],
    });
    return;
  }

  const user = await db
    .selectFrom("users")
    .select(["id", "realname", "username", "role", "raffle_tickets"])
    .where("id", "=", req.auth.userId)
    .executeTakeFirst();

  if (!user) {
    res.status(404).json({
      success: false,
      error: "User not found",
    });
    return;
  }

  const userOutput: UserProfileOutput = {
    id: user.id,
    realname: user.realname,
    username: user.username,
    role: user.role as Role,
    raffleTickets: user.raffle_tickets,
  };

  res.json({
    success: true,
    data: userOutput,
  });
}

export async function updateProfile(req: AuthRequest, res: Response): Promise<void> {
  if (!req.auth) {
    res.status(401).json({
      errors: [{ path: [], message: "Authentication required" }],
    });
    return;
  }

  const validationResult = userProfileUpdateSchema.safeParse(req.body);

  if (!validationResult.success) {
    res.status(400).json({
      success: false,
      error: "Validation failed",
      details: validationResult.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  const updateData: UserProfileUpdateInput = validationResult.data;
  const id = req.auth.userId;

  const existing = await db
    .selectFrom("users")
    .select("id")
    .where("id", "=", id)
    .executeTakeFirst();

  if (!existing) {
    res.status(404).json({
      success: false,
      error: "User not found",
    });
    return;
  }

  if (updateData.username) {
    const duplicate = await db
      .selectFrom("users")
      .select("username")
      .where("username", "=", updateData.username)
      .where("id", "!=", id)
      .executeTakeFirst();

    if (duplicate) {
      res.status(409).json({
        success: false,
        error: "Username already exists",
      });
      return;
    }
  }

  const updateValues: {
    username?: string;
    password_hash?: string;
    password_salt?: string;
  } = {};

  if (updateData.username) {
    updateValues.username = updateData.username;
  }

  if (updateData.password) {
    const salt = makeSalt();
    updateValues.password_salt = salt;
    updateValues.password_hash = hashPassword(updateData.password, salt);
  }

  const updatedUser = await db
    .updateTable("users")
    .set(updateValues)
    .where("id", "=", id)
    .returning(["id", "realname", "username", "role", "raffle_tickets"])
    .executeTakeFirst();

  if (!updatedUser) {
    res.status(500).json({
      success: false,
      error: "Failed to update profile",
    });
    return;
  }

  logger.info(`Updated profile for user "${updatedUser.username}" (id=${id})`);

  const userOutput: UserProfileOutput = {
    id: updatedUser.id,
    realname: updatedUser.realname,
    username: updatedUser.username,
    role: updatedUser.role as Role,
    raffleTickets: updatedUser.raffle_tickets,
  };

  res.json({
    success: true,
    data: userOutput,
  });
}

// Create a new user (admin only).
// Generates a random password and a sign_in_token for first login.
export async function createUser(req: Request, res: Response): Promise<void> {
  const validationResult = userCreateSchema.safeParse(req.body);

  if (!validationResult.success) {
    res.status(400).json({
      success: false,
      error: "Validation failed",
      details: validationResult.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  const userData = validationResult.data;

  // Check for duplicate username or realname
  const existing = await db
    .selectFrom("users")
    .select(["username", "realname"])
    .where((eb) =>
      eb.or([
        eb("username", "=", userData.username),
        eb("realname", "=", userData.realname),
      ]),
    )
    .executeTakeFirst();

  if (existing?.username === userData.username) {
    res.status(409).json({
      success: false,
      error: "Username already exists",
    });
    return;
  }

  if (existing?.realname === userData.realname) {
    res.status(409).json({
      success: false,
      error: "Realname already exists",
    });
    return;
  }

  // Generate password hash + salt and a reusable sign_in_token
  const salt = makeSalt();
  const initialPassword = makeSalt();
  const passwordHash = hashPassword(initialPassword, salt);
  const signInToken = magicToken();

  const result = await db
    .insertInto("users")
    .values({
      username: userData.username,
      realname: userData.realname,
      role: userData.role,
      raffle_tickets: userData.raffleTickets,
      password_hash: passwordHash,
      password_salt: salt,
      sign_in_token: signInToken,
    })
    .returning(["id", "username", "realname", "role", "sign_in_token", "raffle_tickets"])
    .executeTakeFirst();

  if (!result) {
    res.status(500).json({
      success: false,
      error: "Failed to create user",
    });
    return;
  }

  logger.info(`Created new user "${userData.username}" by admin`);

  const output: UserCreateFullOutput = {
    id: result.id,
    username: result.username,
    realname: result.realname,
    role: result.role as Role,
    raffleTickets: result.raffle_tickets,
    signInToken: result.sign_in_token!,
  };

  res.status(201).json({
    success: true,
    data: output,
  });
}

// Update user (admin only)
export async function updateUser(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const validationResult = userUpdateSchema.safeParse(req.body);

  if (!validationResult.success) {
    res.status(400).json({
      success: false,
      error: "Validation failed",
      details: validationResult.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  const updateData: UserUpdateInput = validationResult.data;

  const existing = await db
    .selectFrom("users")
    .select("id")
    .where("id", "=", id)
    .executeTakeFirst();

  if (!existing) {
    res.status(404).json({
      success: false,
      error: "User not found",
    });
    return;
  }

  // Check for duplicate username or realname (excluding self)
  if (updateData.username || updateData.realname) {
    const duplicate = await db
      .selectFrom("users")
      .select(["username", "realname"])
      .where((eb) =>
        eb.or([
          ...(updateData.username
            ? [eb("username", "=", updateData.username)]
            : []),
          ...(updateData.realname
            ? [eb("realname", "=", updateData.realname)]
            : []),
        ]),
      )
      .where("id", "!=", id)
      .executeTakeFirst();

    if (duplicate?.username === updateData.username) {
      res.status(409).json({
        success: false,
        error: "Username already exists",
      });
      return;
    }

    if (duplicate?.realname === updateData.realname) {
      res.status(409).json({
        success: false,
        error: "Realname already exists",
      });
      return;
    }
  }

  const updatedUser = await db
    .updateTable("users")
    .set({
      ...(updateData.realname && { realname: updateData.realname }),
      ...(updateData.username && { username: updateData.username }),
    })
    .where("id", "=", id)
    .returning(["id", "realname", "username", "role", "raffle_tickets"])
    .executeTakeFirst();

  if (!updatedUser) {
    res.status(500).json({
      success: false,
      error: "Failed to update user",
    });
    return;
  }

  logger.info(`Updated user "${updatedUser.username}" (id=${id})`);

  const userOutput: UserGetOutput = {
    id: updatedUser.id,
    realname: updatedUser.realname,
    username: updatedUser.username,
    role: updatedUser.role as Role,
    raffleTickets: updatedUser.raffle_tickets,
  };

  res.json({
    success: true,
    data: userOutput,
  });
}

export async function updateRaffleTickets(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);
  const validationResult = raffleTicketOperationSchema.safeParse(req.body);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({
      success: false,
      error: "Invalid user id",
    });
    return;
  }

  if (!validationResult.success) {
    res.status(400).json({
      success: false,
      error: "Validation failed",
      details: validationResult.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  const { operation, amount } = validationResult.data;

  const existing = await db
    .selectFrom("users")
    .select("id")
    .where("id", "=", id)
    .executeTakeFirst();

  if (!existing) {
    res.status(404).json({
      success: false,
      error: "User not found",
    });
    return;
  }

  const query = db
    .updateTable("users")
    .where("id", "=", id)
    .$if(operation === "decrease", (qb) => qb.where("raffle_tickets", ">=", amount))
    .set({
      raffle_tickets:
        operation === "set"
          ? amount
          : operation === "increase"
            ? sql<number>`${sql.ref("raffle_tickets")} + ${amount}`
            : sql<number>`${sql.ref("raffle_tickets")} - ${amount}`,
    })
    .returning(["id", "realname", "username", "role", "raffle_tickets"]);

  const updatedUser = await query.executeTakeFirst();

  if (!updatedUser) {
    res.status(400).json({
      success: false,
      error: "Raffle ticket count cannot be negative",
    });
    return;
  }

  logger.info(
    `Updated raffle tickets for user "${updatedUser.username}" (id=${id}) with ${operation} ${amount}`,
  );

  const userOutput: UserGetOutput = {
    id: updatedUser.id,
    realname: updatedUser.realname,
    username: updatedUser.username,
    role: updatedUser.role as Role,
    raffleTickets: updatedUser.raffle_tickets,
  };

  res.json({
    success: true,
    data: userOutput,
  });
}

// Delete user (admin only)
export async function deleteUser(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);

  const existing = await db
    .selectFrom("users")
    .select(["id", "username"])
    .where("id", "=", id)
    .executeTakeFirst();

  if (!existing) {
    res.status(404).json({
      success: false,
      error: "User not found",
    });
    return;
  }

  await db.deleteFrom("users").where("id", "=", id).execute();

  logger.info(`Deleted user "${existing.username}" (id=${id})`);

  res.json({
    success: true,
    data: { id: existing.id, username: existing.username },
  });
}

export async function regenerateSignInToken(
  req: Request,
  res: Response,
): Promise<void> {
  const id = Number(req.params.id);
  const signInToken = magicToken();

  const updatedUser = await db
    .updateTable("users")
    .set({ sign_in_token: signInToken })
    .where("id", "=", id)
    .returning(["id", "realname", "username", "role", "sign_in_token", "raffle_tickets"])
    .executeTakeFirst();

  if (!updatedUser) {
    res.status(404).json({
      success: false,
      error: "User not found",
    });
    return;
  }

  logger.info(`Regenerated sign-in token for user "${updatedUser.username}" (id=${id})`);

  const userOutput: UserRegenerateSignInTokenOutput = {
    id: updatedUser.id,
    realname: updatedUser.realname,
    username: updatedUser.username,
    role: updatedUser.role as Role,
    raffleTickets: updatedUser.raffle_tickets,
    signInToken: updatedUser.sign_in_token!,
  };

  res.json({
    success: true,
    data: userOutput,
  });
}

// First login: authenticate using the sign_in_token.
// The sign_in_token remains valid until an admin regenerates it.
export async function firstLoginWithToken(
  req: Request,
  res: Response,
): Promise<void> {
  const body = req.body as FirstLoginRequest & { sign_in_token?: string };
  const signInToken = body.signInToken ?? body.sign_in_token;

  // Look up the user by sign_in_token
  const user = await db
    .selectFrom("users")
    .where("sign_in_token", "=", signInToken)
    .selectAll()
    .executeTakeFirst();

  if (!user) {
    res.status(401).json({
      errors: [{ path: [], message: "Invalid sign_in_token" }],
    });
    return;
  }

  const role = user.role == Role.ADMIN ? Role.ADMIN : Role.USER;
  const accessToken = generateAccessToken({
    userId: user.id,
    username: user.username,
    role: role,
  });
  const refreshToken = await generateRefreshToken({ userId: user.id });

  const response: FirstLoginResponse = {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      username: user.username,
      role: role,
      raffleTickets: user.raffle_tickets,
    },
  };

  logger.info(`First login for user "${user.username}" (id=${user.id})`);

  res.json(response);
}

