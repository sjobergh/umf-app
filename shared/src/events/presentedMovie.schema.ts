import { z } from 'zod';
import { movieSubmissionOutputSchema } from './movieSubmission.schema';

export const presentedMovieOutputSchema = z.object({
  id: z.number(),
  eventId: z.number(),
  movieSubmissionId: z.number(),
  presentedOrder: z.number(),
  presentedAt: z.string(),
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
