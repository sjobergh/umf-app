import { LiveRaffleStreamEvent } from "@umf/shared/events";
import { Role } from "@umf/shared/users";
import type { Response } from "express";

import type { AuthRequest } from "../middleware/authenticate.js";
import {
  addRaffleClient,
  eventExists,
  getLiveRaffleStateForAudience,
  startLiveRaffleSession,
  writeRaffleSseEvent,
} from "../services/liveRaffle.service.js";

function parseId(value: unknown): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function sendError(res: Response, err: unknown, fallback: string): void {
  const error = err as Error & { status?: number };
  res.status(error.status ?? 500).json({ success: false, error: error.message || fallback });
}

function canSeeMovieNames(req: AuthRequest): boolean {
  return req.auth?.role === Role.ADMIN;
}

export async function getRaffleState(req: AuthRequest, res: Response): Promise<void> {
  const eventId = parseId(req.params.eventId);
  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  if (!(await eventExists(eventId))) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }

  try {
    res.status(200).json({ success: true, data: await getLiveRaffleStateForAudience(eventId, canSeeMovieNames(req)) });
  } catch (err) {
    sendError(res, err, "Failed to load raffle state");
  }
}

export async function startLiveRaffle(req: AuthRequest, res: Response): Promise<void> {
  const eventId = parseId(req.params.eventId);
  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  try {
    const session = await startLiveRaffleSession(eventId);
    res.status(201).json({ success: true, data: session });
  } catch (err) {
    sendError(res, err, "Failed to start live raffle");
  }
}

export async function reRaffleLive(req: AuthRequest, res: Response): Promise<void> {
  const eventId = parseId(req.params.eventId);
  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  try {
    const session = await startLiveRaffleSession(eventId, { reRaffle: true });
    res.status(201).json({ success: true, data: session });
  } catch (err) {
    sendError(res, err, "Failed to re-raffle movie");
  }
}

export async function streamRaffleState(req: AuthRequest, res: Response): Promise<void> {
  const eventId = parseId(req.params.eventId);
  if (!eventId) {
    res.status(400).json({ success: false, error: "Invalid event id" });
    return;
  }

  if (!(await eventExists(eventId))) {
    res.status(404).json({ success: false, error: "Event not found" });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const revealMovieNames = canSeeMovieNames(req);
  const cleanup = addRaffleClient(eventId, res, revealMovieNames);
  req.on("close", cleanup);

  try {
    writeRaffleSseEvent(res, LiveRaffleStreamEvent.STATE, await getLiveRaffleStateForAudience(eventId, revealMovieNames));
  } catch (err) {
    writeRaffleSseEvent(res, LiveRaffleStreamEvent.STATE, {
      session: null,
      currentMovie: null,
      presentedMovies: [],
      error: (err as Error).message || "Failed to load raffle state",
    });
  }
}
