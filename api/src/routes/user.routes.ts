import express, { Router } from 'express';
import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
} from '../controllers/user.controller.js';
import { requireRole } from '../middleware/requireRole.js';
import { Role } from '@umf/shared/users';

export const router: Router = express.Router();

// GET /api/users - Get all users (admin only)
router.get('/', requireRole(Role.ADMIN), getAllUsers);

// POST /api/users - Create new user (admin only)
router.post('/', requireRole(Role.ADMIN), createUser);

// PATCH /api/users/:id - Update user (admin only)
router.patch('/:id', requireRole(Role.ADMIN), updateUser);

// DELETE /api/users/:id - Delete user (admin only)
router.delete('/:id', requireRole(Role.ADMIN), deleteUser);
