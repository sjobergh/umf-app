import express, { Router } from 'express';
import {
  getAllUsers,
} from '../controllers/user.controller.js';
import { requireRole } from '../middleware/requireRole.js';
import { Role } from '@umf/shared/users';
//  getUserById,
//  createUser,
//  updateUser,
//  deleteUser

export const router: Router = express.Router();

// GET /api/users - Get all users
router.get('/', requireRole(Role.ADMIN), getAllUsers);

// GET /api/users/:id - Get user by ID
//router.get('/:id', getUserById);
//
//// POST /api/users - Create new user
//router.post('/', createUser);
//
//// PUT /api/users/:id - Update user
//router.put('/:id', updateUser);
//
//// DELETE /api/users/:id - Delete user
//router.delete('/:id', deleteUser);
