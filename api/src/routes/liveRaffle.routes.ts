import { Role } from "@umf/shared/users";
import express, { Router } from "express";

import {
  getRaffleState,
  reRaffleLive,
  startLiveRaffle,
  streamRaffleState,
} from "../controllers/liveRaffle.controller.js";
import { autheticate } from "../middleware/authenticate.js";
import { requireRole } from "../middleware/requireRole.js";

export const router: Router = express.Router({ mergeParams: true });

router.get("/state", autheticate, getRaffleState);
router.get("/stream", autheticate, streamRaffleState);
router.post("/start", autheticate, requireRole(Role.ADMIN), startLiveRaffle);
router.post("/re-raffle", autheticate, requireRole(Role.ADMIN), reRaffleLive);
