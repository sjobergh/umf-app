import express, { Router } from "express";
import {
  createEventAttendant,
  deleteEventAttendant,
  getAllEventAttendants,
  getEventAttendantById,
  updateEventAttendant,
} from "../controllers/eventAttendant.controller.js";
import { autheticate } from "../middleware/authenticate.js";
import { requireRole } from "../middleware/requireRole.js";
import { Role } from "@umf/shared/users";

export const router: Router = express.Router();

// GET /api/event-attendants - Get all event attendants
router.get("/", autheticate, requireRole(Role.ADMIN), getAllEventAttendants);

// GET /api/event-attendants/:id - Get event attendant by id
router.get("/:id", autheticate, requireRole(Role.ADMIN), getEventAttendantById);

// POST /api/event-attendants - Create new event attendant (admin only)
router.post("/", autheticate, requireRole(Role.ADMIN), createEventAttendant);

// PATCH /api/event-attendants/:id - Update event attendant (admin only)
router.patch("/:id", autheticate, requireRole(Role.ADMIN), updateEventAttendant);

// DELETE /api/event-attendants/:id - Delete event attendant (admin only)
router.delete("/:id", autheticate, requireRole(Role.ADMIN), deleteEventAttendant);
