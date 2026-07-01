import {
  pushSubscriptionInputSchema,
  pushSubscriptionUnsubscribeSchema,
} from "@umf/shared/notifications";
import type { Response } from "express";

import type { AuthRequest } from "../middleware/authenticate.js";
import {
  disablePushSubscription,
  getPushSubscriptionStatus,
  isPushConfigured,
  savePushSubscription,
  sendNotificationToUser,
} from "../services/pushNotification.service.js";

function validationMessage(error: unknown): string {
  if (!error || typeof error !== "object" || !("issues" in error)) {
    return "Invalid push notification data";
  }

  const issues = (error as { issues?: Array<{ message?: string }> }).issues;
  return issues?.[0]?.message ?? "Invalid push notification data";
}

function getUserId(req: AuthRequest, res: Response): number | null {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ errors: [{ path: [], message: "Authentication required" }] });
    return null;
  }
  return userId;
}

function sendError(res: Response, err: unknown, fallback: string): void {
  const error = err as Error & { status?: number };
  res.status(error.status ?? 500).json({ success: false, error: error.message || fallback });
}

export async function getMyPushSubscriptionStatus(req: AuthRequest, res: Response): Promise<void> {
  const userId = getUserId(req, res);
  if (!userId) return;

  res.status(200).json({ success: true, data: await getPushSubscriptionStatus(userId) });
}

export async function subscribeToPushNotifications(req: AuthRequest, res: Response): Promise<void> {
  const userId = getUserId(req, res);
  if (!userId) return;

  const input = pushSubscriptionInputSchema.safeParse(req.body);
  if (!input.success) {
    res.status(400).json({ success: false, error: validationMessage(input.error) });
    return;
  }

  const status = await savePushSubscription(
    userId,
    input.data,
    req.headers["user-agent"] ?? null,
  );

  res.status(200).json({ success: true, data: status });
}

export async function unsubscribeFromPushNotifications(req: AuthRequest, res: Response): Promise<void> {
  const userId = getUserId(req, res);
  if (!userId) return;

  const input = pushSubscriptionUnsubscribeSchema.safeParse(req.body);
  if (!input.success) {
    res.status(400).json({ success: false, error: validationMessage(input.error) });
    return;
  }

  const status = await disablePushSubscription(userId, input.data.endpoint);
  res.status(200).json({ success: true, data: status });
}

export async function sendTestPushNotification(req: AuthRequest, res: Response): Promise<void> {
  const userId = getUserId(req, res);
  if (!userId) return;

  if (!isPushConfigured()) {
    res.status(503).json({ success: false, error: "Push notifications are not configured" });
    return;
  }

  try {
    const result = await sendNotificationToUser(userId, {
      title: "UMF notifications enabled",
      body: "You will receive reminders and festival updates here.",
      url: "/dashboard",
      tag: "umf-test-notification",
    });

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    sendError(res, error, "Failed to send test notification");
  }
}
