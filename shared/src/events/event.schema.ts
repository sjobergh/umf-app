import { z } from 'zod';
import { eventAttendantOutputSchema } from './eventAttendant.schema.js';
import { movieSubmissionListOutputSchema } from './movieSubmission.schema.js';

export const eventOutputSchema = z.object({
  id: z.number(),
  name: z.string().min(1),
  description: z.string().nullable(),
  startDate: z.string(),
  endDate: z.string(),
  active: z.boolean(),
  ongoing: z.boolean(),
});

export type EventOutput = z.infer<typeof eventOutputSchema>;

export const eventListOutputSchema = z.array(eventOutputSchema);
export type EventListOutput = z.infer<typeof eventListOutputSchema>;

export const eventResponseSchema = z.object({
  success: z.literal(true),
  data: eventOutputSchema,
});
export type EventResponse = z.infer<typeof eventResponseSchema>;

export const eventListResponseSchema = z.object({
  success: z.literal(true),
  data: eventListOutputSchema,
});
export type EventListResponse = z.infer<typeof eventListResponseSchema>;

export const activeEventParticipationStatusSchema = z.object({
  event: eventOutputSchema,
  participation: z.lazy(() => eventAttendantOutputSchema).nullable(),
  movieSubmissions: z.lazy(() => movieSubmissionListOutputSchema),
});

export const activeEventParticipationStatusResponseSchema = z.object({
  success: z.literal(true),
  data: activeEventParticipationStatusSchema.nullable(),
});

export type ActiveEventParticipationStatus = z.infer<typeof activeEventParticipationStatusSchema>;
export type ActiveEventParticipationStatusResponse = z.infer<typeof activeEventParticipationStatusResponseSchema>;

export const eventDeleteResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    id: z.number(),
    name: z.string(),
  }),
});
export type EventDeleteResponse = z.infer<typeof eventDeleteResponseSchema>;
