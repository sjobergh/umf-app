import { z } from 'zod';

export const MealType = {
  BREAKFAST: 'BREAKFAST',
  LUNCH: 'LUNCH',
  DINNER: 'DINNER',
  EVENING_SNACK: 'EVENING_SNACK',
  SNACK: 'SNACK',
} as const;

export const mealTypeSchema = z.enum(MealType);
export type MealType = z.infer<typeof mealTypeSchema>;

export const foodMenuInputSchema = z.object({
  date: z.string().trim().min(1).max(32),
  mealType: mealTypeSchema,
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).nullable().optional(),
});
export type FoodMenuInput = z.infer<typeof foodMenuInputSchema>;

export const foodMenuUpdateSchema = foodMenuInputSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  { message: 'At least one field is required' },
);
export type FoodMenuUpdateInput = z.infer<typeof foodMenuUpdateSchema>;

export const foodMenuOutputSchema = z.object({
  id: z.number(),
  eventId: z.number(),
  date: z.string(),
  mealType: mealTypeSchema,
  title: z.string(),
  description: z.string().nullable(),
  active: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type FoodMenuOutput = z.infer<typeof foodMenuOutputSchema>;

export const foodMenuListOutputSchema = z.array(foodMenuOutputSchema);
export type FoodMenuListOutput = z.infer<typeof foodMenuListOutputSchema>;

export const foodMenuResponseSchema = z.object({
  success: z.literal(true),
  data: foodMenuOutputSchema,
});
export type FoodMenuResponse = z.infer<typeof foodMenuResponseSchema>;

export const foodMenuListResponseSchema = z.object({
  success: z.literal(true),
  data: foodMenuListOutputSchema,
});
export type FoodMenuListResponse = z.infer<typeof foodMenuListResponseSchema>;

export const activeFoodMenuResponseSchema = z.object({
  success: z.literal(true),
  data: foodMenuOutputSchema.nullable(),
});
export type ActiveFoodMenuResponse = z.infer<typeof activeFoodMenuResponseSchema>;
