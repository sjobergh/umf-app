import express, { Router } from "express";
import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/user.controller.js";
import { requireRole } from "../middleware/requireRole.js";
import { Role } from "@umf/shared/users";
import { autheticate } from "../middleware/authenticate.js";

export const router: Router = express.Router();

// GET /api/users - Get all users (admin only)
router.get("/", autheticate, requireRole(Role.ADMIN), getAllUsers);

// POST /api/users - Create new user (admin only)
router.post("/", autheticate, requireRole(Role.ADMIN), createUser);

// PATCH /api/users/:id - Update user (admin only)
router.patch("/:id", autheticate, requireRole(Role.ADMIN), updateUser);

// DELETE /api/users/:id - Delete user (admin only)
router.delete("/:id", autheticate, requireRole(Role.ADMIN), deleteUser);
