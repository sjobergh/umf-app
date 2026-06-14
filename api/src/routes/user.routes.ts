import express, { Router } from "express";
import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  regenerateSignInToken,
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

// POST /api/users/:id/sign-in-token - Generate a new sign-in token (admin only)
router.post(
  "/:id/sign-in-token",
  autheticate,
  requireRole(Role.ADMIN),
  regenerateSignInToken,
);

// DELETE /api/users/:id - Delete user (admin only)
router.delete("/:id", autheticate, requireRole(Role.ADMIN), deleteUser);
