import { Role } from "@umf/shared/users";
import express, { Router } from "express";

import {
  getCalculatedMovieRatingsForEvent,
  getMyMovieRatingsForEvent,
  saveMyMovieRatingsForEvent,
} from "../controllers/movieRating.controller.js";
import { autheticate } from "../middleware/authenticate.js";
import { requireRole } from "../middleware/requireRole.js";

export const router: Router = express.Router({ mergeParams: true });

router.get("/summary", autheticate, requireRole(Role.ADMIN), getCalculatedMovieRatingsForEvent);
router.get("/me", autheticate, getMyMovieRatingsForEvent);
router.put("/me", autheticate, saveMyMovieRatingsForEvent);
