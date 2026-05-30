import { z } from 'zod';

// Generic error response schema
export const errorResponseSchema = z.object({
  success: z.literal(false),
  error: z.string(),
  errorCode: z.string().optional(),
});

export type ErrorResponse = z.infer<typeof errorResponseSchema>;

// Validation error schema
export const validationErrorResponseSchema = errorResponseSchema.extend({
  details: z.array(z.object({
    field: z.string(),
    message: z.string(),
  })).optional(),
});

export type ValidationErrorResponse = z.infer<typeof validationErrorResponseSchema>;
