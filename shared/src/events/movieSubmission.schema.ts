import { z } from 'zod';

export const movieSubmissionOutputSchema = z.object({
  id: z.number(),
  eventId: z.number(),
  userId: z.number(),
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
