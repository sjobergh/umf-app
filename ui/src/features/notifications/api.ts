import type {
  NotificationTestResponse,
  PushSubscriptionInput,
  PushSubscriptionResponse,
  PushSubscriptionStatus,
  PushSubscriptionStatusResponse,
  PushSubscriptionUnsubscribeInput,
} from "@umf/shared/notifications";
import { apiClient } from "../../lib/apiClient";

export async function fetchPushSubscriptionStatus(): Promise<PushSubscriptionStatus> {
  const result = await apiClient
    .get("notifications/push-subscriptions/me")
    .json<PushSubscriptionStatusResponse>();
  return result.data;
}

export async function savePushSubscription(
  subscription: PushSubscriptionInput,
): Promise<PushSubscriptionStatus> {
  const result = await apiClient
    .post("notifications/push-subscriptions", { json: subscription })
    .json<PushSubscriptionResponse>();
  return result.data;
}

export async function deletePushSubscription(
  data: PushSubscriptionUnsubscribeInput,
): Promise<PushSubscriptionStatus> {
  const result = await apiClient
    .delete("notifications/push-subscriptions", { json: data })
    .json<PushSubscriptionResponse>();
  return result.data;
}

export async function sendTestPushNotification(): Promise<NotificationTestResponse["data"]> {
  const result = await apiClient
    .post("notifications/test")
    .json<NotificationTestResponse>();
  return result.data;
}
