import { Role } from "@umf/shared/users";
import express, { Router } from "express";

import {
  acceptPresentedMovie,
  deletePresentedMovie,
  endPresentedMovieViewing,
  getPresentedMoviesForEvent,
  raffleNextMovieForActiveEvent,
  reRaffleLatestMovieForActiveEvent,
  startPresentedMovieViewing,
} from "../controllers/presentedMovie.controller.js";
import { autheticate } from "../middleware/authenticate.js";
import { requireRole } from "../middleware/requireRole.js";

export const router: Router = express.Router({ mergeParams: true });

router.get("/", autheticate, getPresentedMoviesForEvent);
router.post("/raffle", autheticate, requireRole(Role.ADMIN), raffleNextMovieForActiveEvent);
router.post("/re-raffle", autheticate, requireRole(Role.ADMIN), reRaffleLatestMovieForActiveEvent);
router.post("/:id/accept", autheticate, requireRole(Role.ADMIN), acceptPresentedMovie);
router.post("/:id/start-viewing", autheticate, requireRole(Role.ADMIN), startPresentedMovieViewing);
router.post("/:id/end", autheticate, requireRole(Role.ADMIN), endPresentedMovieViewing);
router.delete("/:id", autheticate, requireRole(Role.ADMIN), deletePresentedMovie);
