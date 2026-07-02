import { z } from 'zod';
import { userGetSchema } from './userGet.schema.js';

export const userProfileUpdateSchema = z.object({
  username: z.string().trim().min(1).max(100).optional(),
  password: z.string().min(8, "Password must be at least 8 characters").max(200).optional(),
}).refine((data) => data.username !== undefined || data.password !== undefined, {
  message: "Username or password is required",
});

export type UserProfileUpdateInput = z.infer<typeof userProfileUpdateSchema>;

export const userProfileOutputSchema = userGetSchema;
export type UserProfileOutput = z.infer<typeof userProfileOutputSchema>;
