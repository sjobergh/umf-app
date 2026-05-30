import { z } from 'zod';

// Success response schema
export const successResponseSchema = z.object({
  success: z.literal(true),
  data: z.any().optional(),
  message: z.string().optional(),
});

export type SuccessResponse<T = any> = z.infer<typeof successResponseSchema> & { data?: T };

// Generic response schema that can be either success or error
export const genericResponseSchema = z.union([
  successResponseSchema,
  z.object({
    success: z.literal(false),
    error: z.string(),
    errorCode: z.string().optional(),
  })
]);

export type GenericResponse<T = any> = SuccessResponse<T> | {
  success: false;
  error: string;
  errorCode?: string;
  details?: Record<string, any>;
};
