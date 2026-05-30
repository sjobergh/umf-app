import { z } from 'zod';

// User update schema
export const userUpdateSchema = z.object({
  username: z.string().min(1).max(100).optional(),
  realname: z.string().min(1).optional(),
});

// User update input type
export type UserUpdateInput = z.infer<typeof userUpdateSchema>;

// User update output type
export const userUpdateOutputSchema = userUpdateSchema.extend({
  id: z.number(),
});
export type UserUpdateOutput = z.infer<typeof userUpdateOutputSchema>;
