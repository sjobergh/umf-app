import { Badge, Box, Button, Flex, Stack, Text } from "@chakra-ui/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { PushSubscriptionStatus } from "@umf/shared/notifications";
import {
  deletePushSubscription,
  fetchPushSubscriptionStatus,
  savePushSubscription,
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

export function NotificationMenuToggle() {
  const supported = pushNotificationsSupported();
  const [permission, setPermission] = useState<NotificationPermission>(
    supported ? Notification.permission : "denied",
  );
  const [status, setStatus] = useState<PushSubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(supported);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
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

  const enabled = permission === "granted" && Boolean(status?.subscribed);
  const canToggle = supported && Boolean(status?.vapidPublicKey) && permission !== "denied";

  const statusLabel = useMemo(() => {
    if (!supported) return "Unsupported";
    if (!status?.vapidPublicKey) return "Not configured";
    if (enabled) return "Enabled";
    if (permission === "denied") return "Blocked";
    return "Disabled";
  }, [enabled, permission, status?.vapidPublicKey, supported]);

  const statusColor = statusLabel === "Enabled"
    ? "green"
    : statusLabel === "Blocked" || statusLabel === "Not configured"
      ? "red"
      : "gray";

  const helperText = useMemo(() => {
    if (!supported) return "This browser does not support web push.";
    if (!status?.vapidPublicKey) return "API push keys are missing.";
    if (permission === "denied") return "Enable notifications in browser site settings.";
    return "Festival reminders and raffle updates.";
  }, [permission, status?.vapidPublicKey, supported]);

  const handleEnable = async () => {
    if (!canToggle || !status?.vapidPublicKey) return;

    setSubmitting(true);
    setMessage(null);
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
      setMessage("Notifications enabled.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to enable notifications"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDisable = async () => {
    setSubmitting(true);
    setMessage(null);
    setError(null);
    try {
      const endpoint = await unsubscribeBrowserFromPush();
      if (endpoint) {
        setStatus(await deletePushSubscription({ endpoint }));
      } else {
        await loadStatus();
      }
      setMessage("Notifications disabled.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to disable notifications"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box px={3} py={3} borderBottom="1px solid" borderColor="ui.border" minW="260px">
      <Stack gap={3}>
        <Flex align="center" justify="space-between" gap={3}>
          <Box minW={0}>
            <Text fontWeight={700} fontSize="sm" color="ui.text.heading">
              Notifications
            </Text>
            <Text fontSize="xs" color="ui.text.muted">
              {helperText}
            </Text>
          </Box>
          <Badge colorPalette={statusColor} flexShrink={0}>{statusLabel}</Badge>
        </Flex>

        {message && <Text fontSize="xs" color="ui.success.text">{message}</Text>}
        {error && <Text fontSize="xs" color="ui.error.text" overflowWrap="anywhere">{error}</Text>}

        {enabled ? (
          <Button size="sm" variant="subtle" onClick={handleDisable} loading={submitting}>
            Disable notifications
          </Button>
        ) : (
          <Button size="sm" colorPalette="umf" onClick={handleEnable} loading={submitting || loading} disabled={!canToggle}>
            Enable notifications
          </Button>
        )}
      </Stack>
    </Box>
  );
}
