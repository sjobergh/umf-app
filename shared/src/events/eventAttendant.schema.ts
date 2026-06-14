import { z } from 'zod';

export const eventParticipationInputSchema = z.object({
  attendance: z.string().trim().max(2000).nullable().optional(),
  participatingDays: z.array(z.string().trim().min(1)).min(1),
  foodParticipation: z.string().trim().max(2000).nullable().optional(),
});

export type EventParticipationInput = z.infer<typeof eventParticipationInputSchema>;

export const eventAttendantOutputSchema = z.object({
  id: z.number(),
  eventId: z.number(),
  userId: z.number(),
  attendance: z.string().nullable(),
  participatingDays: z.array(z.string()),
  foodParticipation: z.string().nullable(),
});

export type EventAttendantOutput = z.infer<typeof eventAttendantOutputSchema>;

export const eventAttendantListOutputSchema = z.array(eventAttendantOutputSchema);
export type EventAttendantListOutput = z.infer<typeof eventAttendantListOutputSchema>;

export const eventAttendantResponseSchema = z.object({
  success: z.literal(true),
  data: eventAttendantOutputSchema,
});
export type EventAttendantResponse = z.infer<typeof eventAttendantResponseSchema>;

export const eventAttendantListResponseSchema = z.object({
  success: z.literal(true),
  data: eventAttendantListOutputSchema,
});
export type EventAttendantListResponse = z.infer<typeof eventAttendantListResponseSchema>;
