import { z } from 'zod';
import { movieSubmissionOutputSchema } from './movieSubmission.schema.js';

export const PresentedMovieStatus = {
  RAFFLED: 'RAFFLED',
  ACCEPTED: 'ACCEPTED',
  VIEWING: 'VIEWING',
  ENDED: 'ENDED',
} as const;

export const presentedMovieStatusSchema = z.enum(PresentedMovieStatus);
export type PresentedMovieStatus = z.infer<typeof presentedMovieStatusSchema>;

export const presentedMovieOutputSchema = z.object({
  id: z.number(),
  eventId: z.number(),
  movieSubmissionId: z.number(),
  presentedOrder: z.number(),
  presentedAt: z.string(),
  endedAt: z.string().nullable(),
  status: presentedMovieStatusSchema,
  movie: movieSubmissionOutputSchema,
});

export type PresentedMovieOutput = z.infer<typeof presentedMovieOutputSchema>;

export const presentedMovieListOutputSchema = z.array(presentedMovieOutputSchema);
export type PresentedMovieListOutput = z.infer<typeof presentedMovieListOutputSchema>;

export const presentedMovieResponseSchema = z.object({
  success: z.literal(true),
  data: presentedMovieOutputSchema,
});
export type PresentedMovieResponse = z.infer<typeof presentedMovieResponseSchema>;

export const presentedMovieListResponseSchema = z.object({
  success: z.literal(true),
  data: presentedMovieListOutputSchema,
});
export type PresentedMovieListResponse = z.infer<typeof presentedMovieListResponseSchema>;
