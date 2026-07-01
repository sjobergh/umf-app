import { Badge, Button, Card, Flex, Heading, Stack, Text } from "@chakra-ui/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { PushSubscriptionStatus } from "@umf/shared/notifications";
import {
  deletePushSubscription,
  fetchPushSubscriptionStatus,
  savePushSubscription,
  sendTestPushNotification,
} from "./api";
import {
  pushNotificationsSupported,
  requestNotificationPermission,
  subscribeBrowserToPush,
  unsubscribeBrowserFromPush,
} from "./pushSubscription";

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) return error.message;
  return fallback;
}

export function NotificationPermissionCard() {
  const supported = pushNotificationsSupported();
  const [permission, setPermission] = useState<NotificationPermission>(
    supported ? Notification.permission : "denied",
  );
  const [status, setStatus] = useState<PushSubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(supported);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    if (!supported) return;

    setLoading(true);
    setError(null);
    try {
      setStatus(await fetchPushSubscriptionStatus());
      setPermission(Notification.permission);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load notification settings"));
    } finally {
      setLoading(false);
    }
  }, [supported]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const canEnable = supported && Boolean(status?.vapidPublicKey) && permission !== "denied";
  const permissionLabel = useMemo(() => {
    if (!supported) return "Unsupported";
    if (!status?.vapidPublicKey) return "Not configured";
    if (permission === "granted" && status.subscribed) return "Enabled";
    if (permission === "denied") return "Blocked";
    return "Disabled";
  }, [permission, status?.subscribed, status?.vapidPublicKey, supported]);

  const permissionColor = permissionLabel === "Enabled"
    ? "green"
    : permissionLabel === "Blocked" || permissionLabel === "Not configured"
      ? "red"
      : "gray";

  const handleEnable = async () => {
    if (!canEnable || !status?.vapidPublicKey) return;

    setSubmitting(true);
    setNotice(null);
    setError(null);
    try {
      const result = await requestNotificationPermission();
      setPermission(result);
      if (result !== "granted") {
        setError("Notification permission was not granted.");
        return;
      }

      const subscription = await subscribeBrowserToPush(status.vapidPublicKey);
      setStatus(await savePushSubscription(subscription));
      setNotice("Notifications enabled for this device.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to enable notifications"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDisable = async () => {
    setSubmitting(true);
    setNotice(null);
    setError(null);
    try {
      const endpoint = await unsubscribeBrowserFromPush();
      if (endpoint) {
        setStatus(await deletePushSubscription({ endpoint }));
      } else {
        await loadStatus();
      }
      setNotice("Notifications disabled for this device.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to disable notifications"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendTest = async () => {
    setSubmitting(true);
    setNotice(null);
    setError(null);
    try {
      const result = await sendTestPushNotification();
      setNotice(result.sent > 0 ? "Test notification sent." : "No active subscription was available for the test.");
      await loadStatus();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to send test notification"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card.Root borderRadius="2xl" bg="ui.surface" borderColor="ui.border" boxShadow="soft" minW={0}>
      <Card.Body p={{ base: 4, md: 6 }}>
        <Stack gap={4} minW={0}>
          <Flex justify="space-between" align="flex-start" gap={3} flexWrap="wrap">
            <Stack gap={1} minW={0}>
              <Badge colorPalette={permissionColor} alignSelf="flex-start">{permissionLabel}</Badge>
              <Heading size="md">Notifications</Heading>
            </Stack>
          </Flex>

          <Text color="ui.text.muted">
            Receive festival reminders, raffle updates, and rating prompts on this device.
          </Text>

          {!supported && (
            <Text color="red.700">This browser does not support web push notifications.</Text>
          )}
          {supported && !loading && !status?.vapidPublicKey && (
            <Text color="red.700">Push notifications need VAPID keys configured on the API.</Text>
          )}
          {permission === "denied" && supported && (
            <Text color="red.700">Notifications are blocked. Enable them in your browser site settings to subscribe.</Text>
          )}
          {notice && <Text color="green.700">{notice}</Text>}
          {error && <Text color="red.700">{error}</Text>}

          <Flex gap={3} flexWrap="wrap">
            {status?.subscribed && permission === "granted" ? (
              <Button variant="subtle" onClick={handleDisable} loading={submitting} disabled={!supported}>
                Disable notifications
              </Button>
            ) : (
              <Button colorPalette="umf" onClick={handleEnable} loading={submitting || loading} disabled={!canEnable}>
                Enable notifications
              </Button>
            )}
            <Button
              variant="outline"
              onClick={handleSendTest}
              loading={submitting}
              disabled={!supported || !status?.subscribed || permission !== "granted"}
            >
              Send test
            </Button>
          </Flex>
        </Stack>
      </Card.Body>
    </Card.Root>
  );
}
