import express, { Router } from "express";
import {
  createMovieSubmission,
  deleteMovieSubmission,
  getAllMovieSubmissions,
  getMovieSubmissionById,
  updateMovieSubmission,
} from "../controllers/movieSubmission.controller.js";
import { autheticate } from "../middleware/authenticate.js";

export const router: Router = express.Router({ mergeParams: true });

// GET /api/events/:eventId/movie-submissions - Get submissions for an event
router.get("/", autheticate, getAllMovieSubmissions);

// GET /api/events/:eventId/movie-submissions/:id - Get event submission by id
router.get("/:id", autheticate, getMovieSubmissionById);

// POST /api/events/:eventId/movie-submissions - Submit own movie to an event
router.post("/", autheticate, createMovieSubmission);

// PATCH /api/events/:eventId/movie-submissions/:id - Update event submission
router.patch("/:id", autheticate, updateMovieSubmission);

// DELETE /api/events/:eventId/movie-submissions/:id - Delete event submission
router.delete("/:id", autheticate, deleteMovieSubmission);
