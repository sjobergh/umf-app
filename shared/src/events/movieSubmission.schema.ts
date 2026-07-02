import { z } from 'zod';

export const movieSubmissionInputSchema = z.object({
  title: z.string().trim().min(1).max(300),
  imdbId: z.string().trim().max(32).nullable().optional(),
  format: z.string().trim().max(100).nullable().optional(),
  durationMinutes: z.number().int().positive().nullable().optional(),
});

export type MovieSubmissionInput = z.infer<typeof movieSubmissionInputSchema>;

export const movieSubmissionOutputSchema = z.object({
  id: z.number(),
  eventId: z.number(),
  userId: z.number(),
  title: z.string(),
  imdbId: z.string().nullable(),
  format: z.string().nullable(),
  durationMinutes: z.number().int().positive().nullable(),
  thumbnailUrl: z.string().nullable().optional(),
  thumbnailMimeType: z.string().nullable().optional(),
  thumbnailSizeBytes: z.number().nullable().optional(),
  thumbnailSource: z.string().nullable().optional(),
  thumbnailUpdatedAt: z.string().nullable().optional(),
});

export type MovieSubmissionOutput = z.infer<typeof movieSubmissionOutputSchema>;

export const movieSubmissionListOutputSchema = z.array(movieSubmissionOutputSchema);
export type MovieSubmissionListOutput = z.infer<typeof movieSubmissionListOutputSchema>;

export const movieSubmissionResponseSchema = z.object({
  success: z.literal(true),
  data: movieSubmissionOutputSchema,
});
export type MovieSubmissionResponse = z.infer<typeof movieSubmissionResponseSchema>;

export const movieSubmissionListResponseSchema = z.object({
  success: z.literal(true),
  data: movieSubmissionListOutputSchema,
});
export type MovieSubmissionListResponse = z.infer<typeof movieSubmissionListResponseSchema>;
