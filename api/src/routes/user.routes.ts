import express, { Router } from "express";
import {
  getAllUsers,
  getProfile,
  updateProfile,
  createUser,
  updateUser,
  deleteUser,
  regenerateSignInToken,
  updateRaffleTickets,
} from "../controllers/user.controller.js";
import { requireRole } from "../middleware/requireRole.js";
import { Role } from "@umf/shared/users";
import { autheticate } from "../middleware/authenticate.js";

export const router: Router = express.Router();

// GET /api/users - Get all users (admin only)
router.get("/", autheticate, requireRole(Role.ADMIN), getAllUsers);

// POST /api/users - Create new user (admin only)
router.post("/", autheticate, requireRole(Role.ADMIN), createUser);

// GET /api/users/me - Get current user's profile
router.get("/me", autheticate, getProfile);

// PATCH /api/users/me - Update current user's username or password
router.patch("/me", autheticate, updateProfile);

// PATCH /api/users/:id - Update user (admin only)
router.patch("/:id", autheticate, requireRole(Role.ADMIN), updateUser);

// PATCH /api/users/:id/raffle-tickets - Adjust raffle ticket count (admin only)
router.patch(
  "/:id/raffle-tickets",
  autheticate,
  requireRole(Role.ADMIN),
  updateRaffleTickets,
);

// POST /api/users/:id/sign-in-token - Generate a new sign-in token (admin only)
router.post(
  "/:id/sign-in-token",
  autheticate,
  requireRole(Role.ADMIN),
  regenerateSignInToken,
);

// DELETE /api/users/:id - Delete user (admin only)
router.delete("/:id", autheticate, requireRole(Role.ADMIN), deleteUser);
