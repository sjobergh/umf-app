import express, { Router } from "express";
import { config } from "../config.js";
import {
  createMovieSubmission,
  deleteMovieSubmission,
  deleteMovieSubmissionThumbnail,
  getAllMovieSubmissions,
  getMovieSubmissionById,
  getMovieSubmissionThumbnail,
  updateMovieSubmission,
  uploadMovieSubmissionThumbnail,
} from "../controllers/movieSubmission.controller.js";
import { autheticate } from "../middleware/authenticate.js";

export const router: Router = express.Router({ mergeParams: true });

// GET /api/events/:eventId/movie-submissions - Get submissions for an event
router.get("/", autheticate, getAllMovieSubmissions);

// GET /api/events/:eventId/movie-submissions/:id - Get event submission by id
router.get("/:id", autheticate, getMovieSubmissionById);

// GET /api/events/:eventId/movie-submissions/:id/thumbnail - Get event submission thumbnail
router.get("/:id/thumbnail", autheticate, getMovieSubmissionThumbnail);

// PUT /api/events/:eventId/movie-submissions/:id/thumbnail - Upload/replace event submission thumbnail
router.put(
  "/:id/thumbnail",
  autheticate,
  express.raw({ type: "*/*", limit: config.maxMovieThumbnailBytes }),
  uploadMovieSubmissionThumbnail,
);

// DELETE /api/events/:eventId/movie-submissions/:id/thumbnail - Delete event submission thumbnail
router.delete("/:id/thumbnail", autheticate, deleteMovieSubmissionThumbnail);

// POST /api/events/:eventId/movie-submissions - Submit own movie to an event
router.post("/", autheticate, createMovieSubmission);

// PATCH /api/events/:eventId/movie-submissions/:id - Update event submission
router.patch("/:id", autheticate, updateMovieSubmission);

// DELETE /api/events/:eventId/movie-submissions/:id - Delete event submission
router.delete("/:id", autheticate, deleteMovieSubmission);
