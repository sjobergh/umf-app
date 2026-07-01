import { z } from 'zod';
import { presentedMovieOutputSchema } from './presentedMovie.schema.js';

export const MOVIE_RATING_MIN = 0;
export const MOVIE_RATING_MAX = 5;
export const MOVIE_RATING_STEP = 0.25;

export const movieRatingValueSchema = z
  .number()
  .min(MOVIE_RATING_MIN)
  .max(MOVIE_RATING_MAX)
  .refine((value) => Number.isInteger(value / MOVIE_RATING_STEP), {
    message: 'Rating must use 0.25 increments',
  });

export const movieRatingInputSchema = z
  .object({
    presentedMovieId: z.number().int().positive(),
    bestMovieRating: movieRatingValueSchema.nullable(),
    bestAtmosphereRating: movieRatingValueSchema.nullable(),
    refrained: z.boolean(),
  })
  .refine(
    (value) => (
      value.refrained
        ? value.bestMovieRating === null && value.bestAtmosphereRating === null
        : value.bestMovieRating !== null && value.bestAtmosphereRating !== null
    ),
    {
      message: 'Provide ratings for both categories or mark the movie as not watched',
      path: ['bestMovieRating'],
    },
  );

export type MovieRatingInput = z.infer<typeof movieRatingInputSchema>;

export const movieRatingBatchInputSchema = z.object({
  ratings: z.array(movieRatingInputSchema),
});
export type MovieRatingBatchInput = z.infer<typeof movieRatingBatchInputSchema>;

export const movieRatingOutputSchema = z.object({
  id: z.number(),
  eventId: z.number(),
  eventAttendantId: z.number(),
  userId: z.number(),
  presentedMovieId: z.number(),
  movieSubmissionId: z.number(),
  bestMovieRating: movieRatingValueSchema.nullable(),
  bestAtmosphereRating: movieRatingValueSchema.nullable(),
  refrained: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type MovieRatingOutput = z.infer<typeof movieRatingOutputSchema>;

export const rateableMovieRatingOutputSchema = z.object({
  presentedMovie: presentedMovieOutputSchema,
  submitterName: z.string().nullable(),
  rating: movieRatingOutputSchema.nullable(),
});
export type RateableMovieRatingOutput = z.infer<typeof rateableMovieRatingOutputSchema>;

export const rateableMovieRatingListOutputSchema = z.array(rateableMovieRatingOutputSchema);
export type RateableMovieRatingListOutput = z.infer<typeof rateableMovieRatingListOutputSchema>;

export const movieRatingResponseSchema = z.object({
  success: z.literal(true),
  data: movieRatingOutputSchema,
});
export type MovieRatingResponse = z.infer<typeof movieRatingResponseSchema>;

export const rateableMovieRatingListResponseSchema = z.object({
  success: z.literal(true),
  data: rateableMovieRatingListOutputSchema,
});
export type RateableMovieRatingListResponse = z.infer<typeof rateableMovieRatingListResponseSchema>;

export const calculatedMovieRatingCategorySchema = z.object({
  average: z.number().nullable(),
  count: z.number().int().nonnegative(),
});
export type CalculatedMovieRatingCategory = z.infer<typeof calculatedMovieRatingCategorySchema>;

export const calculatedMovieRatingOutputSchema = z.object({
  presentedMovie: presentedMovieOutputSchema,
  submitterName: z.string().nullable(),
  ratingCount: z.number().int().nonnegative(),
  refrainedCount: z.number().int().nonnegative(),
  bestMovieRating: calculatedMovieRatingCategorySchema,
  bestAtmosphereRating: calculatedMovieRatingCategorySchema,
});
export type CalculatedMovieRatingOutput = z.infer<typeof calculatedMovieRatingOutputSchema>;

export const calculatedMovieRatingListOutputSchema = z.array(calculatedMovieRatingOutputSchema);
export type CalculatedMovieRatingListOutput = z.infer<typeof calculatedMovieRatingListOutputSchema>;

export const calculatedMovieRatingListResponseSchema = z.object({
  success: z.literal(true),
  data: calculatedMovieRatingListOutputSchema,
});
export type CalculatedMovieRatingListResponse = z.infer<typeof calculatedMovieRatingListResponseSchema>;
