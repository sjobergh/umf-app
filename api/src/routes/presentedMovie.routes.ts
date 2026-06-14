import { Role } from "@umf/shared/users";
import express, { Router } from "express";

import {
  getPresentedMoviesForEvent,
  raffleNextMovieForActiveEvent,
} from "../controllers/presentedMovie.controller.js";
import { autheticate } from "../middleware/authenticate.js";
import { requireRole } from "../middleware/requireRole.js";

export const router: Router = express.Router({ mergeParams: true });

router.get("/", autheticate, getPresentedMoviesForEvent);
router.post("/raffle", autheticate, requireRole(Role.ADMIN), raffleNextMovieForActiveEvent);
