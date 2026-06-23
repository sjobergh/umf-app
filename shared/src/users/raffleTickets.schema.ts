import { z } from 'zod';

export const raffleTicketOperationSchema = z.discriminatedUnion('operation', [
  z.object({
    operation: z.literal('increase'),
    amount: z.number().int().positive(),
  }),
  z.object({
    operation: z.literal('decrease'),
    amount: z.number().int().positive(),
  }),
  z.object({
    operation: z.literal('set'),
    amount: z.number().int().min(0),
  }),
]);

export type RaffleTicketOperationInput = z.infer<typeof raffleTicketOperationSchema>;
