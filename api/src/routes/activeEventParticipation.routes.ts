import express, { Router } from "express";
import {
  getActiveEventParticipationStatus,
  upsertActiveEventParticipation,
} from "../controllers/activeEventParticipation.controller.js";
import { autheticate } from "../middleware/authenticate.js";

export const router: Router = express.Router();

router.get("/", autheticate, getActiveEventParticipationStatus);
router.put("/participation", autheticate, upsertActiveEventParticipation);
