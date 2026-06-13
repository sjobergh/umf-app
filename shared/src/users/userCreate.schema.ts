import { z } from 'zod';
import { Role } from './user.types';

// User creation schema
export const userCreateSchema = z.object({
  username: z.string().min(1).max(100),
  realname: z.string().min(1).max(100),
  role: z.enum(Role).default(Role.USER)
});

// User creation input type
export type UserCreateInput = z.infer<typeof userCreateSchema>;

// User creation output type
export const userCreateOutputSchema = userCreateSchema.extend({
  id: z.number(),
});
export type UserCreateOutput = z.infer<typeof userCreateOutputSchema>;

// User creation full output — includes the sign_in_token that the admin
// must hand to the new user for their first login.
export const userCreateFullOutputSchema = userCreateOutputSchema.extend({
  signInToken: z.string(),
});
export type UserCreateFullOutput = z.infer<typeof userCreateFullOutputSchema>;
