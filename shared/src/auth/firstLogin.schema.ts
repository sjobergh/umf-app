import { z } from "zod/v4";
import { userDetailsSchema, loginResponseSchema } from "./login.schema";

// --- Request schema ---

export const firstLoginRequestSchema = z.object({
  signInToken: z.string().min(1, "sign_in_token is required"),
});

export type FirstLoginRequest = z.infer<typeof firstLoginRequestSchema>;

// --- Response schema ---

export const firstLoginResponseSchema = loginResponseSchema;

export type FirstLoginResponse = z.infer<typeof firstLoginResponseSchema>;
