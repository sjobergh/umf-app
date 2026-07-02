import { z } from 'zod';
import { presentedMovieOutputSchema } from './presentedMovie.schema.js';

export const LiveRaffleStatus = {
  IDLE: 'IDLE',
  SPINNING: 'SPINNING',
  COMPLETED: 'COMPLETED',
} as const;

export const liveRaffleStatusSchema = z.enum(LiveRaffleStatus);
export type LiveRaffleStatus = z.infer<typeof liveRaffleStatusSchema>;

export const liveRaffleCandidateSchema = z.object({
  movieSubmissionId: z.number(),
  title: z.string(),
  format: z.string().nullable(),
  durationMinutes: z.number().int().positive().nullable().optional(),
  userId: z.number(),
  submitterName: z.string(),
  raffleTickets: z.number().int().positive(),
});
export type LiveRaffleCandidate = z.infer<typeof liveRaffleCandidateSchema>;

export const liveRaffleSessionSchema = z.object({
  id: z.string(),
  eventId: z.number(),
  status: liveRaffleStatusSchema,
  startedAt: z.string(),
  revealAt: z.string(),
  durationMs: z.number().int().positive(),
  candidates: z.array(liveRaffleCandidateSchema),
  winnerMovieSubmissionId: z.number(),
  finalRotationDeg: z.number(),
  presentedMovieId: z.number().nullable(),
});
export type LiveRaffleSession = z.infer<typeof liveRaffleSessionSchema>;

export const liveRaffleStateSchema = z.object({
  session: liveRaffleSessionSchema.nullable(),
  currentMovie: presentedMovieOutputSchema.nullable(),
  presentedMovies: z.array(presentedMovieOutputSchema),
});
export type LiveRaffleState = z.infer<typeof liveRaffleStateSchema>;

export const liveRaffleStateResponseSchema = z.object({
  success: z.literal(true),
  data: liveRaffleStateSchema,
});
export type LiveRaffleStateResponse = z.infer<typeof liveRaffleStateResponseSchema>;

export const liveRaffleSessionResponseSchema = z.object({
  success: z.literal(true),
  data: liveRaffleSessionSchema,
});
export type LiveRaffleSessionResponse = z.infer<typeof liveRaffleSessionResponseSchema>;

export const LiveRaffleStreamEvent = {
  STATE: 'raffle.state',
  STARTED: 'raffle.started',
  COMPLETED: 'raffle.completed',
  PRESENTED_MOVIE_UPDATED: 'presentedMovie.updated',
} as const;

export const liveRaffleStreamEventSchema = z.enum(LiveRaffleStreamEvent);
export type LiveRaffleStreamEvent = z.infer<typeof liveRaffleStreamEventSchema>;
