import { z } from "zod/v4";
import { loginResponseSchema } from "./login.schema.js";

// --- Request schema ---

export const firstLoginRequestSchema = z
  .object({
    signInToken: z.string().min(1, "sign_in_token is required").optional(),
    sign_in_token: z.string().min(1, "sign_in_token is required").optional(),
  })
  .refine((data) => data.signInToken || data.sign_in_token, {
    path: ["sign_in_token"],
    message: "sign_in_token is required",
  })
  .transform((data) => ({
    signInToken: data.signInToken ?? data.sign_in_token!,
  }));

export type FirstLoginRequest = z.infer<typeof firstLoginRequestSchema>;

// --- Response schema ---

export const firstLoginResponseSchema = loginResponseSchema;

export type FirstLoginResponse = z.infer<typeof firstLoginResponseSchema>;
