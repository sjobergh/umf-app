import type { PushSubscriptionInput } from "@umf/shared/notifications";

const SERVICE_WORKER_READY_TIMEOUT_MS = 8000;

export function pushNotificationsSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "Notification" in window &&
    "serviceWorker" in navigator &&
    "PushManager" in window
  );
}

function urlBase64ToUint8Array(value: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const output = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; i += 1) {
    output[i] = rawData.charCodeAt(i);
  }

  return output;
}

async function getReadyServiceWorkerRegistration(): Promise<ServiceWorkerRegistration> {
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise<never>((_, reject) => {
      window.setTimeout(
        () => reject(new Error("Service worker did not become ready. Build and serve the production app to test push notifications.")),
        SERVICE_WORKER_READY_TIMEOUT_MS,
      );
    }),
  ]);
}

function toPushSubscriptionInput(subscription: PushSubscription): PushSubscriptionInput {
  const json = subscription.toJSON();
  const p256dh = json.keys?.p256dh;
  const auth = json.keys?.auth;

  if (!json.endpoint || !p256dh || !auth) {
    throw new Error("Browser returned an incomplete push subscription");
  }

  return {
    endpoint: json.endpoint,
    expirationTime: json.expirationTime ?? null,
    keys: { p256dh, auth },
  };
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!pushNotificationsSupported()) return "denied";
  if (Notification.permission !== "default") return Notification.permission;
  return Notification.requestPermission();
}

export async function subscribeBrowserToPush(vapidPublicKey: string): Promise<PushSubscriptionInput> {
  const registration = await getReadyServiceWorkerRegistration();
  const existing = await registration.pushManager.getSubscription();

  const subscription = existing ?? await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
  });

  return toPushSubscriptionInput(subscription);
}

export async function unsubscribeBrowserFromPush(): Promise<string | null> {
  const registration = await getReadyServiceWorkerRegistration();
  const subscription = await registration.pushManager.getSubscription();
  const endpoint = subscription?.endpoint ?? null;

  if (subscription) {
    await subscription.unsubscribe();
  }

  return endpoint;
}
