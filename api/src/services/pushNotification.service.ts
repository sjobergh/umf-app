import type { NotificationPayload, PushSubscriptionInput, PushSubscriptionStatus } from "@umf/shared/notifications";
import webpush from "web-push";

import { config } from "../config.js";
import { db } from "../db/db.js";
import {
  eventAttendantColumns,
  eventAttendantTable,
  pushSubscriptionColumns,
  pushSubscriptionTable,
} from "../db/schema.js";
import type { NewPushSubscription, PushSubscription } from "../db/types.js";
import { logger } from "../utils/logger.js";

export type PushSendResult = {
  sent: number;
  failed: number;
};

const vapidConfigured = Boolean(config.vapidPublicKey && config.vapidPrivateKey);

if (vapidConfigured) {
  webpush.setVapidDetails(config.vapidSubject, config.vapidPublicKey, config.vapidPrivateKey);
}

function toWebPushSubscription(subscription: PushSubscription): webpush.PushSubscription {
  return {
    endpoint: subscription.endpoint,
    keys: {
      p256dh: subscription.p256dh,
      auth: subscription.auth,
    },
  };
}

function isExpiredSubscriptionError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "statusCode" in error &&
    ((error as { statusCode?: number }).statusCode === 404 || (error as { statusCode?: number }).statusCode === 410)
  );
}

export function isPushConfigured(): boolean {
  return vapidConfigured;
}

export function getVapidPublicKey(): string {
  return config.vapidPublicKey;
}

export async function getPushSubscriptionStatus(userId: number): Promise<PushSubscriptionStatus> {
  const rows = await db
    .selectFrom(pushSubscriptionTable)
    .selectAll(pushSubscriptionTable)
    .where(pushSubscriptionColumns.disabledAt, "is", null)
    .where(pushSubscriptionColumns.userId, "=", userId)
    .execute();

  return {
    vapidPublicKey: getVapidPublicKey(),
    subscribed: rows.length > 0,
    subscriptionCount: rows.length,
  };
}

export async function savePushSubscription(
  userId: number,
  input: PushSubscriptionInput,
  userAgent: string | null,
): Promise<PushSubscriptionStatus> {
  const now = new Date().toISOString();
  const data: NewPushSubscription = {
    user_id: userId,
    endpoint: input.endpoint,
    p256dh: input.keys.p256dh,
    auth: input.keys.auth,
    user_agent: userAgent,
    created_at: now,
    updated_at: now,
    last_used_at: null,
    disabled_at: null,
  };

  await db
    .insertInto(pushSubscriptionTable)
    .values(data)
    .onConflict((oc) =>
      oc.column(pushSubscriptionColumns.endpoint).doUpdateSet({
        [pushSubscriptionColumns.userId]: userId,
        [pushSubscriptionColumns.p256dh]: input.keys.p256dh,
        [pushSubscriptionColumns.auth]: input.keys.auth,
        [pushSubscriptionColumns.userAgent]: userAgent,
        [pushSubscriptionColumns.updatedAt]: now,
        [pushSubscriptionColumns.disabledAt]: null,
      }),
    )
    .execute();

  return getPushSubscriptionStatus(userId);
}

export async function disablePushSubscription(userId: number, endpoint: string): Promise<PushSubscriptionStatus> {
  const now = new Date().toISOString();

  await db
    .updateTable(pushSubscriptionTable)
    .set({
      [pushSubscriptionColumns.updatedAt]: now,
      [pushSubscriptionColumns.disabledAt]: now,
    })
    .where(pushSubscriptionColumns.userId, "=", userId)
    .where(pushSubscriptionColumns.endpoint, "=", endpoint)
    .execute();

  return getPushSubscriptionStatus(userId);
}

async function disableEndpoint(endpoint: string): Promise<void> {
  const now = new Date().toISOString();
  await db
    .updateTable(pushSubscriptionTable)
    .set({
      [pushSubscriptionColumns.updatedAt]: now,
      [pushSubscriptionColumns.disabledAt]: now,
    })
    .where(pushSubscriptionColumns.endpoint, "=", endpoint)
    .execute();
}

async function markEndpointUsed(endpoint: string): Promise<void> {
  const now = new Date().toISOString();
  await db
    .updateTable(pushSubscriptionTable)
    .set({
      [pushSubscriptionColumns.updatedAt]: now,
      [pushSubscriptionColumns.lastUsedAt]: now,
    })
    .where(pushSubscriptionColumns.endpoint, "=", endpoint)
    .execute();
}

async function sendToSubscriptions(
  subscriptions: PushSubscription[],
  payload: NotificationPayload,
): Promise<PushSendResult> {
  if (!isPushConfigured()) {
    const err = new Error("Push notifications are not configured") as Error & { status?: number };
    err.status = 503;
    throw err;
  }

  let sent = 0;
  let failed = 0;
  const body = JSON.stringify(payload);

  await Promise.all(subscriptions.map(async (subscription) => {
    try {
      await webpush.sendNotification(toWebPushSubscription(subscription), body);
      await markEndpointUsed(subscription.endpoint);
      sent += 1;
    } catch (error) {
      failed += 1;
      if (isExpiredSubscriptionError(error)) {
        await disableEndpoint(subscription.endpoint);
      }
      logger.warn(`Failed to send push notification to endpoint=${subscription.endpoint}: ${(error as Error).message}`);
    }
  }));

  return { sent, failed };
}

export async function sendNotificationToUser(
  userId: number,
  payload: NotificationPayload,
): Promise<PushSendResult> {
  const subscriptions = await db
    .selectFrom(pushSubscriptionTable)
    .selectAll(pushSubscriptionTable)
    .where(pushSubscriptionColumns.disabledAt, "is", null)
    .where(pushSubscriptionColumns.userId, "=", userId)
    .execute();

  return sendToSubscriptions(subscriptions, payload);
}

export async function sendNotificationToEventParticipants(
  eventId: number,
  payload: NotificationPayload,
): Promise<PushSendResult> {
  const subscriptions = await db
    .selectFrom(pushSubscriptionTable)
    .innerJoin(
      eventAttendantTable,
      `${eventAttendantTable}.${eventAttendantColumns.userId}`,
      `${pushSubscriptionTable}.${pushSubscriptionColumns.userId}`,
    )
    .selectAll(pushSubscriptionTable)
    .where(pushSubscriptionColumns.disabledAt, "is", null)
    .where(`${eventAttendantTable}.${eventAttendantColumns.eventId}`, "=", eventId)
    .execute();

  return sendToSubscriptions(subscriptions, payload);
}
