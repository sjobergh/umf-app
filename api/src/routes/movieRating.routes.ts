import express, { Router } from "express";

import {
  getMyMovieRatingsForEvent,
  saveMyMovieRatingsForEvent,
} from "../controllers/movieRating.controller.js";
import { autheticate } from "../middleware/authenticate.js";

export const router: Router = express.Router({ mergeParams: true });

router.get("/me", autheticate, getMyMovieRatingsForEvent);
router.put("/me", autheticate, saveMyMovieRatingsForEvent);
