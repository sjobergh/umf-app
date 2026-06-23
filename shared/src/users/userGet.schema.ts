import { z } from 'zod';
import { Role } from './user.types.js';

export const userGetSchema = z.object({
  id: z.number(),
  realname: z.string().min(1),
  username: z.string().min(1),
  role: z.enum(Role),
  raffleTickets: z.number().int().min(0),
  signInToken: z.string().nullable().optional(),
});

export type UserGetOutput = z.infer<typeof userGetSchema>;

// User list schema (multiple users)
export const userGetListSchema = z.array(userGetSchema);
export type UserGetListOutput = z.infer<typeof userGetListSchema>;

export const userRegenerateSignInTokenOutputSchema = userGetSchema.extend({
  signInToken: z.string(),
});
export type UserRegenerateSignInTokenOutput = z.infer<
  typeof userRegenerateSignInTokenOutputSchema
>;
