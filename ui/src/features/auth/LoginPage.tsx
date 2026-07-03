import {
  Box,
  Button,
  Card,
  Field,
  Flex,
  Heading,
  Image,
  Input,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../auth/useAuth";
import filmIcon from "../../assets/film_26.png";
import roundIcon from "../../assets/round_26.png";
import { useLocalization } from "../localization/LocalizationProvider";

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { t } = useLocalization();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const usernameInvalid = submitted && username.trim().length === 0;
  const passwordInvalid = submitted && password.trim().length === 0;

  async function handleSubmit(
    event: SubmitEvent<HTMLDivElement>,
  ): Promise<void> {
    event.preventDefault();
    setSubmitted(true);

    if (!username.trim() || !password.trim()) {
      return;
    }
    await login({ username, password });
    navigate("/dashboard");
  }

  return (
    <Flex
      minH="100dvh"
      align="center"
      justify="center"
      bg="linear-gradient(135deg, #100c18 0%, #21113f 48%, #8c52ff 100%)"
      px={4}
      py={8}
      position="relative"
      overflowX="hidden"
      w="full"
      maxW="100vw"
      css={{
        "& button, & a[href], & input:not([type=hidden])": {
          minHeight: "44px",
          minWidth: "44px",
        },
      }}
    >
      <Image
        src={roundIcon}
        alt=""
        position="absolute"
        boxSize={{ base: "260px", md: "460px" }}
        right={{ base: "-130px", md: "-90px" }}
        top={{ base: "-80px", md: "-140px" }}
        opacity={0.16}
        aria-hidden="true"
      />
      <Image
        src={filmIcon}
        alt=""
        position="absolute"
        boxSize={{ base: "220px", md: "360px" }}
        left={{ base: "-110px", md: "6vw" }}
        bottom={{ base: "-80px", md: "8vh" }}
        opacity={0.12}
        aria-hidden="true"
      />

      <Card.Root
        w="full"
        maxW="440px"
        borderRadius="2xl"
        boxShadow="glow"
        bg="ui.surface"
        border="1px solid"
        borderColor="ui.border"
        backdropFilter="blur(16px)"
        position="relative"
        minW={0}
      >
        <Card.Header pb={0}>
          <Stack gap={4} textAlign="center" align="center">
            <Flex
              boxSize="76px"
              borderRadius="2xl"
              bg="ui.accent.bg"
              border="1px solid"
              borderColor="ui.accent.border"
              align="center"
              justify="center"
              boxShadow="soft"
            >
              <Image src={filmIcon} alt="UMF" boxSize="58px" objectFit="contain" />
            </Flex>
            <Box minW={0}>
              <Heading size="xl" color="ui.text.heading" letterSpacing="-0.03em">
                {t("Welcome back")}
              </Heading>
              <Text color="ui.text.muted" mt={2}>
                {t("Sign in to Ulvila Movie Festival")}
              </Text>
            </Box>
          </Stack>
        </Card.Header>

        <Card.Body pt={8}>
          <Box as="form" onSubmit={handleSubmit}>
            <Stack gap={4}>
              <Field.Root required invalid={usernameInvalid}>
                <Field.Label color="ui.text.heading" fontWeight={700}>
                  {t("Username")}
                  <Field.RequiredIndicator />
                </Field.Label>

                <Input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder={t("Enter your username")}
                  autoComplete="username"
                  bg="ui.surface"
                  borderColor="ui.border"
                  color="ui.text.heading"
                  _placeholder={{ color: "ui.text.muted" }}
                  _focus={{ borderColor: "ui.accent", boxShadow: "0 0 0 1px var(--chakra-colors-ui-accent)" }}
                />

                <Field.ErrorText>{t("Username is required.")}</Field.ErrorText>
              </Field.Root>

              <Field.Root required invalid={passwordInvalid}>
                <Field.Label color="ui.text.heading" fontWeight={700}>
                  {t("Password")}
                  <Field.RequiredIndicator />
                </Field.Label>

                <Input
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={t("Enter your password")}
                  type="password"
                  autoComplete="current-password"
                  bg="ui.surface"
                  borderColor="ui.border"
                  color="ui.text.heading"
                  _placeholder={{ color: "ui.text.muted" }}
                  _focus={{ borderColor: "ui.accent", boxShadow: "0 0 0 1px var(--chakra-colors-ui-accent)" }}
                />

                <Field.ErrorText>{t("Password is required.")}</Field.ErrorText>
              </Field.Root>

              <Button
                type="submit"
                bg="ui.accent"
                color="ui.accent.text"
                size="lg"
                w="full"
                mt={2}
                _hover={{ bg: "ui.accent.hover" }}
              >
                {t("Sign in")}
              </Button>
            </Stack>
          </Box>
        </Card.Body>
      </Card.Root>
    </Flex>
  );
}
