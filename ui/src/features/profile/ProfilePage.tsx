import {
  Box,
  Button,
  Card,
  Field,
  Flex,
  Heading,
  Input,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useCallback, useEffect, useMemo, useState, type SubmitEvent } from "react";
import { useAuth } from "../auth/useAuth";
import { fetchProfile, updateProfile, type UserProfileOutput } from "./api";
import { useLocalization } from "../localization/LocalizationProvider";

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function ProfilePage() {
  const { updateCurrentUser } = useAuth();
  const { t } = useLocalization();
  const [profile, setProfile] = useState<UserProfileOutput | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProfile();
      setProfile(data);
      setUsername(data.username);
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to load profile")));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const trimmedUsername = username.trim();
  const usernameChanged = !!profile && trimmedUsername !== profile.username;
  const wantsPasswordChange = password.length > 0 || confirmPassword.length > 0;
  const passwordTooShort = wantsPasswordChange && password.length < 8;
  const passwordsMismatch = wantsPasswordChange && password !== confirmPassword;
  const usernameInvalid = submitted && trimmedUsername.length === 0;
  const canSubmit = useMemo(
    () =>
      !!profile &&
      trimmedUsername.length > 0 &&
      !passwordTooShort &&
      !passwordsMismatch &&
      (usernameChanged || (wantsPasswordChange && password.length >= 8)),
    [password.length, passwordTooShort, passwordsMismatch, profile, trimmedUsername.length, usernameChanged, wantsPasswordChange],
  );

  async function handleSubmit(event: SubmitEvent<HTMLDivElement>) {
    event.preventDefault();
    setSubmitted(true);
    setNotice(null);
    setError(null);

    if (!canSubmit || !profile) return;

    setSubmitting(true);
    try {
      const updatedProfile = await updateProfile({
        ...(usernameChanged ? { username: trimmedUsername } : {}),
        ...(wantsPasswordChange ? { password } : {}),
      });
      setProfile(updatedProfile);
      setUsername(updatedProfile.username);
      setPassword("");
      setConfirmPassword("");
      setSubmitted(false);
      updateCurrentUser({
        userId: updatedProfile.id,
        username: updatedProfile.username,
        role: updatedProfile.role,
        raffleTickets: updatedProfile.raffleTickets,
      });
      setNotice(t("Profile updated."));
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to update profile")));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Stack gap={6} maxW="720px" minW={0}>
      <Box minW={0}>
        <Heading size="lg" overflowWrap="anywhere">{t("Profile")}</Heading>
        <Text color="ui.text.muted" mt={1} overflowWrap="anywhere">
          {t("Manage your username and password.")}
        </Text>
      </Box>

      {notice && (
        <Card.Root bg="ui.success.bg" borderColor="ui.success.border" p={4}>
          <Text color="ui.success.text" overflowWrap="anywhere">{notice}</Text>
        </Card.Root>
      )}

      {error && (
        <Card.Root bg="ui.error.bg" borderColor="ui.error.border" p={4}>
          <Stack gap={3}>
            <Text color="ui.error.text" overflowWrap="anywhere">{error}</Text>
            <Button size="sm" variant="subtle" alignSelf={{ base: "stretch", sm: "flex-start" }} onClick={() => void loadProfile()}>
              {t("Retry")}
            </Button>
          </Stack>
        </Card.Root>
      )}

      <Card.Root bg="ui.surface" borderColor="ui.border">
        <Card.Header>
          <Heading size="md">{t("Account details")}</Heading>
          <Text color="ui.text.muted" fontSize="sm">
            {t("Real name is read-only here and can only be changed by an admin.")}
          </Text>
        </Card.Header>
        <Card.Body>
          {loading && <Text>{t("Loading profile…")}</Text>}

          {!loading && profile && (
            <Box as="form" onSubmit={handleSubmit}>
              <Stack gap={5}>
                <Field.Root>
                  <Field.Label>{t("Real name")}</Field.Label>
                  <Input value={profile.realname} disabled readOnly />
                  <Field.HelperText>{t("Ask an admin if this needs to be changed.")}</Field.HelperText>
                </Field.Root>

                <Field.Root required invalid={usernameInvalid}>
                  <Field.Label>
                    {t("Username")}
                    <Field.RequiredIndicator />
                  </Field.Label>
                  <Input
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    autoComplete="username"
                  />
                  <Field.ErrorText>{t("Username is required.")}</Field.ErrorText>
                </Field.Root>

                <Field.Root invalid={submitted && passwordTooShort}>
                  <Field.Label>{t("New password")}</Field.Label>
                  <Input
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    type="password"
                    autoComplete="new-password"
                    placeholder={t("Leave blank to keep current password")}
                  />
                  <Field.HelperText>{t("Use at least 8 characters.")}</Field.HelperText>
                  <Field.ErrorText>{t("Password must be at least 8 characters.")}</Field.ErrorText>
                </Field.Root>

                <Field.Root invalid={submitted && passwordsMismatch}>
                  <Field.Label>{t("Confirm new password")}</Field.Label>
                  <Input
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    type="password"
                    autoComplete="new-password"
                    placeholder={t("Repeat new password")}
                  />
                  <Field.ErrorText>{t("Passwords do not match.")}</Field.ErrorText>
                </Field.Root>

                <Flex justify="flex-end" flexDirection={{ base: "column", sm: "row" }} gap={3}>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={submitting}
                    onClick={() => {
                      if (!profile) return;
                      setUsername(profile.username);
                      setPassword("");
                      setConfirmPassword("");
                      setSubmitted(false);
                      setNotice(null);
                      setError(null);
                    }}
                    w={{ base: "full", sm: "auto" }}
                  >
                    {t("Reset")}
                  </Button>
                  <Button
                    type="submit"
                    colorPalette="umf"
                    loading={submitting}
                    disabled={!canSubmit}
                    w={{ base: "full", sm: "auto" }}
                  >
                    {t("Save changes")}
                  </Button>
                </Flex>
              </Stack>
            </Box>
          )}
        </Card.Body>
      </Card.Root>
    </Stack>
  );
}
