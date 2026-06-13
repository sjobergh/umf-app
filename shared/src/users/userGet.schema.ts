import { z } from 'zod';
import { Role } from './user.types';

export const userGetSchema = z.object({
  id: z.number(),
  realname: z.string().min(1),
  username: z.string().min(1),
  role: z.enum(Role),
  signInToken: z.string().optional(),
});

export type UserGetOutput = z.infer<typeof userGetSchema>;

// User list schema (multiple users)
export const userGetListSchema = z.array(userGetSchema);
export type UserGetListOutput = z.infer<typeof userGetListSchema>;
