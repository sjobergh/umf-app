import {
  Box,
  Button,
  Card,
  Flex,
  Heading,
  Image,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import filmIcon from "../../assets/film_26.png";
import roundIcon from "../../assets/round_26.png";
import { useAuth } from "./useAuth";
import { useLocalization } from "../localization/LocalizationProvider";

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function FirstLoginPage() {
  const navigate = useNavigate();
  const params = useParams<{ token: string }>();
  const [searchParams] = useSearchParams();
  const { firstLogin } = useAuth();
  const { t } = useLocalization();
  const attemptedRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  const token = params.token ?? searchParams.get("token") ?? "";

  useEffect(() => {
    if (attemptedRef.current) return;
    attemptedRef.current = true;

    if (!token) {
      setError(t("First-login link is missing a token."));
      return;
    }

    firstLogin(token)
      .then(() => {
        navigate("/dashboard", { replace: true });
      })
      .catch((err) => {
        setError(getErrorMessage(err, t("First-login link is invalid or has already been used.")));
      });
  }, [firstLogin, navigate, t, token]);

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
        "& button, & a[href]": {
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
                {t("First login")}
              </Heading>
              <Text color="ui.text.muted" mt={2}>
                {t("Activating your Ulvila Movie Festival account")}
              </Text>
            </Box>
          </Stack>
        </Card.Header>

        <Card.Body pt={8}>
          <Stack gap={4} textAlign="center">
            {error ? (
              <>
                <Card.Root bg="ui.error.bg" borderColor="ui.error.border" p={4}>
                  <Text color="ui.error.text" overflowWrap="anywhere">{error}</Text>
                </Card.Root>
                <Button asChild colorPalette="umf" minH="44px" minW="44px">
                  <Link to="/login">{t("Go to login")}</Link>
                </Button>
              </>
            ) : (
              <Text color="ui.text">{t("Signing you in…")}</Text>
            )}
          </Stack>
        </Card.Body>
      </Card.Root>
    </Flex>
  );
}
