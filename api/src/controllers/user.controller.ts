import { Request, Response } from "express";
import { logger } from "../utils/logger.js";

import { db } from "../db/db.js";
import { hashPassword, makeSalt, magicToken } from "../utils/password.js";
import { generateAccessToken, generateRefreshToken } from "../utils/jwt.js";
import { Role, User } from "@umf/shared/users";
import {
  userCreateSchema,
  userUpdateSchema,
  UserCreateInput,
  UserUpdateInput,
  UserCreateOutput,
  UserGetOutput,
  UserGetListOutput,
  UserCreateFullOutput,
} from "@umf/shared/users";
import {
  FirstLoginRequest,
  FirstLoginResponse,
} from "@umf/shared/auth";
import { AuthRequest } from "../middleware/authenticate.js";

// Get all users with proper typing
export async function getAllUsers(req: Request, res: Response) {
  var userRows = await db
    .selectFrom("users")
    .select(["id", "realname", "username"])
    .execute();

  var users: UserGetListOutput = userRows.map((u) => ({
    id: u.id,
    realname: u.realname,
    username: u.username,
  }));

  res.status(200).json({
    success: true,
    data: users,
  });
}

// Get user by ID with proper typing
//export const getUserById = (req: Request, res: Response) => {
//  const id = Number(req.params.id);
//  const user = users.find(u => u.id === id);
//
//  if (!user) {
//    return res.status(404).json({
//      success: false,
//      error: 'User not found'
//    });
//  }
//
//  logger.info(`Getting user with id ${id}`);
//
//  // Transform user to correct output type
//  const userOutput: UserGetOutput = {
//    id: user.id,
//    name: user.name,
//    email: user.email,
//    age: user.age,
//    createdAt: user.createdAt,
//    updatedAt: user.updatedAt
//  };
//
//  res.status(200).json({
//    success: true,
//    data: userOutput
//  });
//};
//
//// Create new user with validation using shared schemas
//export const createUser = (req: Request, res: Response) => {
//  // Validate request body using Zod schema
//  const validationResult = userCreateSchema.safeParse(req.body);
//
//  if (!validationResult.success) {
//    const errorResponse: ValidationErrorResponse = {
//      success: false,
//      error: 'Validation failed',
//      details: validationResult.error.issues.map(issue => ({
//        field: issue.path.join('.'),
//        message: issue.message
//      }))
//    };
//
//    return res.status(400).json(errorResponse);
//  }
//
//  const userData: UserCreateInput = validationResult.data;
//
//  // Create the new user
//  const newUser: UserCreateOutput = {
//    id: users.length + 1,
//    name: userData.name,
//    email: userData.email,
//    age: userData.age,
//    createdAt: new Date().toISOString(),
//    updatedAt: new Date().toISOString()
//  };
//
//  users.push(newUser);
//  logger.info(`Created new user with id ${newUser.id}`);
//
//  res.status(201).json({
//    success: true,
//    data: newUser
//  });
//};
//
//// Update user with validation using shared schemas
//export const updateUser = (req: Request, res: Response) => {
//  const id = Number(req.params.id);
//  const userIndex = users.findIndex(u => u.id === id);
//
//  if (userIndex === -1) {
//    return res.status(404).json({
//      success: false,
//      error: 'User not found'
//    });
//  }
//
//  // Validate request body using Zod schema
//  const validationResult = userUpdateSchema.safeParse(req.body);
//
//  if (!validationResult.success) {
//    const errorResponse: ValidationErrorResponse = {
//      success: false,
//      error: 'Validation failed',
//      details: validationResult.error.issues.map(issue => ({
//        field: issue.path.join('.'),
//        message: issue.message
//      }))
//    };
//
//    return res.status(400).json(errorResponse);
//  }
//
//  const updateData: UserUpdateInput = validationResult.data;
//
//  // Update the user
//  const updatedUser = {
//    ...users[userIndex],
//    ...updateData,
//    updatedAt: new Date().toISOString()
//  };
//
//  users[userIndex] = updatedUser;
//
//  logger.info(`Updated user with id ${id}`);
//
//  // Transform to output type
//  const userOutput: UserGetOutput = {
//    id: updatedUser.id,
//    name: updatedUser.name,
//    email: updatedUser.email,
//    age: updatedUser.age,
//    createdAt: updatedUser.createdAt,
//    updatedAt: updatedUser.updatedAt
//  };
//
//  res.status(200).json({
//    success: true,
//    data: userOutput
//  });
//};
//
//// Delete user
//export const deleteUser = (req: Request, res: Response) => {
//  const id = Number(req.params.id);
//  const userIndex = users.findIndex(u => u.id === id);
//
//  if (userIndex === -1) {
//    return res.status(404).json({
//      success: false,
//      error: 'User not found'
//    });
//  }
//
//  const deletedUser = users.splice(userIndex, 1)[0];
//  logger.info(`Deleted user with id ${id}`);
//
//  // Transform to output type
//  const userOutput: UserGetOutput = {
//    id: deletedUser.id,
//    name: deletedUser.name,
//    email: deletedUser.email,
//    age: deletedUser.age,
//    createdAt: deletedUser.createdAt,
//    updatedAt: deletedUser.updatedAt
//  };
//
//  res.status(200).json({
//    success: true,
//    data: userOutput
//  });
//};

// --- Active controller functions ---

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

  const userData: UserCreateInput = validationResult.data;

  // Check for duplicate username
  const existing = await db
    .selectFrom("users")
    .select("id")
    .where("username", "=", userData.username)
    .executeTakeFirst();

  if (existing) {
    res.status(409).json({
      success: false,
      error: "Username already exists",
    });
    return;
  }

  // Generate password hash + salt and a one-time sign_in_token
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
      password_hash: passwordHash,
      password_salt: salt,
      sign_in_token: signInToken,
    })
    .returning(["id", "username", "realname", "role", "sign_in_token"])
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
    signInToken: result.sign_in_token!,
  };

  res.status(201).json({
    success: true,
    data: output,
  });
}

// First login: authenticate using the sign_in_token.
// Invalidates the token and returns JWT access + refresh tokens.
export async function firstLoginWithToken(
  req: Request,
  res: Response
): Promise<void> {
  const { signInToken } = req.body as FirstLoginRequest;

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

  // Invalidate the sign_in_token so it can't be reused
  await db
    .updateTable("users")
    .set({ sign_in_token: null })
    .where("id", "=", user.id)
    .execute();

  const role = user.role == Role.ADMIN ? Role.ADMIN : Role.USER;
  const accessToken = generateAccessToken({ userId: user.id, role: role });
  const refreshToken = await generateRefreshToken({ userId: user.id });

  const response: FirstLoginResponse = {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      username: user.username,
      role: role,
    },
  };

  logger.info(`First login for user "${user.username}" (id=${user.id})`);

  res.json(response);
}

// Get current authenticated user
export async function getMe(req: AuthRequest, res: Response): Promise<void> {
  res.json(req.user);
}
