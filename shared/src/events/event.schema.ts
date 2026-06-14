import { z } from 'zod';

export const eventOutputSchema = z.object({
  id: z.number(),
  name: z.string().min(1),
  description: z.string().nullable(),
  startDate: z.string(),
  endDate: z.string(),
  active: z.boolean(),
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

export const eventDeleteResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    id: z.number(),
    name: z.string(),
  }),
});
export type EventDeleteResponse = z.infer<typeof eventDeleteResponseSchema>;
