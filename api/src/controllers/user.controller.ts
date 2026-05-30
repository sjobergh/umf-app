import { Request, Response } from 'express';
import { logger } from '../utils/logger.js';

import { db } from '../db/db.js';

import {
    userCreateSchema,
    userUpdateSchema,
    UserCreateInput,
    UserUpdateInput,
    UserCreateOutput,
    UserGetOutput,
    UserGetListOutput
} from '@umf/shared/users'


import {
  successResponseSchema,
  errorResponseSchema,
  ValidationErrorResponse
} from '@umf/shared';

// Get all users with proper typing
export async function getAllUsers(req: Request, res: Response) {
  var userRows = await db.selectFrom("users").selectAll().execute();

  var users: UserGetListOutput = userRows.map(u => ({
    id: u.id,
    realname: u.realname,
    username: u.username
  }));

  res.status(200).json({
    success: true,
    data: users
  });
};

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
