import express, { Router } from "express";
import {
  createEvent,
  deleteEvent,
  getAllEvents,
  getEventById,
  updateEvent,
} from "../controllers/event.controller.js";
import { router as movieSubmissionRouter } from "./movieSubmission.routes.js";
import { router as presentedMovieRouter } from "./presentedMovie.routes.js";
import { router as movieRatingRouter } from "./movieRating.routes.js";
import { router as liveRaffleRouter } from "./liveRaffle.routes.js";
import { router as foodMenuRouter } from "./foodMenu.routes.js";
import { autheticate } from "../middleware/authenticate.js";
import { requireRole } from "../middleware/requireRole.js";
import { Role } from "@umf/shared/users";

export const router: Router = express.Router();

router.use("/:eventId/movie-submissions", movieSubmissionRouter);
router.use("/:eventId/presented-movies", presentedMovieRouter);
router.use("/:eventId/movie-ratings", movieRatingRouter);
router.use("/:eventId/raffle", liveRaffleRouter);
router.use("/:eventId/food-menus", foodMenuRouter);

// GET /api/events - Get all events
router.get("/", autheticate, getAllEvents);

// GET /api/events/:id - Get event by id
router.get("/:id", autheticate, getEventById);

// POST /api/events - Create new event (admin only)
router.post("/", autheticate, requireRole(Role.ADMIN), createEvent);

// PATCH /api/events/:id - Update event (admin only)
router.patch("/:id", autheticate, requireRole(Role.ADMIN), updateEvent);

// DELETE /api/events/:id - Delete event (admin only)
router.delete("/:id", autheticate, requireRole(Role.ADMIN), deleteEvent);
