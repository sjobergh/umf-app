import express, { Router } from "express";
import { Role } from "@umf/shared/users";

import {
  activateFoodMenu,
  createFoodMenu,
  deleteFoodMenu,
  getActiveFoodMenu,
  getAllFoodMenus,
  updateFoodMenu,
} from "../controllers/foodMenu.controller.js";
import { autheticate } from "../middleware/authenticate.js";
import { requireRole } from "../middleware/requireRole.js";

export const router: Router = express.Router({ mergeParams: true });

// GET /api/events/:eventId/food-menus - Browse all menu items for an event
router.get("/", autheticate, getAllFoodMenus);

// GET /api/events/:eventId/food-menus/active - Get currently active meal menu
router.get("/active", autheticate, getActiveFoodMenu);

// POST /api/events/:eventId/food-menus - Create menu item (admin only)
router.post("/", autheticate, requireRole(Role.ADMIN), createFoodMenu);

// PATCH /api/events/:eventId/food-menus/:id - Update menu item (admin only)
router.patch("/:id", autheticate, requireRole(Role.ADMIN), updateFoodMenu);

// POST /api/events/:eventId/food-menus/:id/activate - Mark menu item active (admin only)
router.post("/:id/activate", autheticate, requireRole(Role.ADMIN), activateFoodMenu);

// DELETE /api/events/:eventId/food-menus/:id - Delete menu item (admin only)
router.delete("/:id", autheticate, requireRole(Role.ADMIN), deleteFoodMenu);
