import { z } from 'zod';

// User creation schema
export const userCreateSchema = z.object({
  username: z.string().min(1).max(100),
  realname: z.string().min(1).max(100),
  password: z.string().min(8, "Password too short").max(128, "Password too long"),
});

// User creation input type
export type UserCreateInput = z.infer<typeof userCreateSchema>;

// User creation output type
export const userCreateOutputSchema = userCreateSchema.extend({
  id: z.number(),
});
export type UserCreateOutput = z.infer<typeof userCreateOutputSchema>;
