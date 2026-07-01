import { z } from 'zod';

export const pushSubscriptionKeysSchema = z.object({
  p256dh: z.string().min(1),
  auth: z.string().min(1),
});
export type PushSubscriptionKeysInput = z.infer<typeof pushSubscriptionKeysSchema>;

export const pushSubscriptionInputSchema = z.object({
  endpoint: z.url(),
  expirationTime: z.number().nullable().optional(),
  keys: pushSubscriptionKeysSchema,
});
export type PushSubscriptionInput = z.infer<typeof pushSubscriptionInputSchema>;

export const pushSubscriptionUnsubscribeSchema = z.object({
  endpoint: z.url(),
});
export type PushSubscriptionUnsubscribeInput = z.infer<typeof pushSubscriptionUnsubscribeSchema>;

export const notificationPayloadSchema = z.object({
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(500),
  url: z.string().trim().min(1).max(500).optional(),
  tag: z.string().trim().min(1).max(120).optional(),
});
export type NotificationPayload = z.infer<typeof notificationPayloadSchema>;

export const pushSubscriptionStatusSchema = z.object({
  vapidPublicKey: z.string(),
  subscribed: z.boolean(),
  subscriptionCount: z.number().int().nonnegative(),
});
export type PushSubscriptionStatus = z.infer<typeof pushSubscriptionStatusSchema>;

export const pushSubscriptionStatusResponseSchema = z.object({
  success: z.literal(true),
  data: pushSubscriptionStatusSchema,
});
export type PushSubscriptionStatusResponse = z.infer<typeof pushSubscriptionStatusResponseSchema>;

export const pushSubscriptionResponseSchema = z.object({
  success: z.literal(true),
  data: pushSubscriptionStatusSchema,
});
export type PushSubscriptionResponse = z.infer<typeof pushSubscriptionResponseSchema>;

export const notificationTestResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({ sent: z.number().int().nonnegative(), failed: z.number().int().nonnegative() }),
});
export type NotificationTestResponse = z.infer<typeof notificationTestResponseSchema>;
