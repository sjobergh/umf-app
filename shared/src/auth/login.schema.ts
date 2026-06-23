import { z } from "zod/v4";
import { Role } from "../users/index.js";

// --- Request schemas ----

export const loginRequestSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

// --- Response schemas ----

export const userDetailsSchema = z.object({
  id: z.number(),
  username: z.string(),
  //role: z.string(),
  role: z.enum(Role),
  raffleTickets: z.number().int().min(0),
  language: z.string().optional(),
});

export const loginResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  user: userDetailsSchema,
});

export type LoginResponse = z.infer<typeof loginResponseSchema>;
export type UserDetails = z.infer<typeof userDetailsSchema>;

export const refreshRequestSchema = z.object({
  token: z.string(),
});

export type RefreshRequest = z.infer<typeof refreshRequestSchema>;
