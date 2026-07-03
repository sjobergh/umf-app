import { PresentedMovieStatus, type EventOutput, type LiveRaffleState } from "@umf/shared/events";
import { Badge, Box, Button, Card, Flex, Heading, Image, Stack, Table, Text } from "@chakra-ui/react";
import { useCallback, useEffect, useState } from "react";
import { connectRaffleStream, fetchActiveEvent, fetchMovieThumbnail, fetchRaffleState } from "./api";
import { RaffleWheel } from "./RaffleWheel";
import { useLocalization } from "../localization/LocalizationProvider";

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function formatDate(value: string | null, locale: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function statusColor(status: string): "purple" | "green" | "blue" | "gray" {
  if (status === PresentedMovieStatus.RAFFLED) return "purple";
  if (status === PresentedMovieStatus.ACCEPTED) return "green";
  if (status === PresentedMovieStatus.VIEWING) return "blue";
  return "gray";
}

type CurrentMovie = NonNullable<LiveRaffleState["currentMovie"]>;

function shouldShowCurrentMovieThumbnail(movie: CurrentMovie): boolean {
  return movie.status !== PresentedMovieStatus.RAFFLED && Boolean(movie.movie.thumbnailUrl);
}

function CurrentMovieThumbnail({ movie }: { movie: CurrentMovie }) {
  const { t } = useLocalization();
  const [thumbnailSrc, setThumbnailSrc] = useState<string | null>(null);
  const [thumbnailFailed, setThumbnailFailed] = useState(false);

  useEffect(() => {
    let isActive = true;
    let objectUrl: string | null = null;

    setThumbnailSrc(null);
    setThumbnailFailed(false);

    if (!shouldShowCurrentMovieThumbnail(movie)) {
      return () => {
        isActive = false;
      };
    }

    void fetchMovieThumbnail(movie.movie.eventId, movie.movie.id)
      .then((blob) => {
        if (!isActive) return;
        objectUrl = URL.createObjectURL(blob);
        setThumbnailSrc(objectUrl);
      })
      .catch(() => {
        if (isActive) setThumbnailFailed(true);
      });

    return () => {
      isActive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [movie.movie.eventId, movie.movie.id, movie.movie.thumbnailUrl, movie.status]);

  return (
    <Box
      w={{ base: "112px", sm: "128px" }}
      h={{ base: "168px", sm: "192px" }}
      flexShrink={0}
      borderRadius="xl"
      overflow="hidden"
      bg="ui.bg"
      borderWidth="1px"
      borderColor="ui.border"
      boxShadow="soft"
    >
      {thumbnailSrc ? (
        <Image
          src={thumbnailSrc}
          alt={`${movie.movie.title} thumbnail`}
          w="full"
          h="full"
          objectFit="cover"
        />
      ) : (
        <Box display="grid" placeItems="center" w="full" h="full" px={3}>
          <Text color="ui.text.muted" fontSize="xs" textAlign="center" overflowWrap="anywhere">
            {thumbnailFailed ? t("Thumbnail unavailable") : t("Loading thumbnail…")}
          </Text>
        </Box>
      )}
    </Box>
  );
}

export function RafflePage() {
  const { t, locale } = useLocalization();
  const [activeEvent, setActiveEvent] = useState<EventOutput | null>(null);
  const [raffleState, setRaffleState] = useState<LiveRaffleState | null>(null);
  const [loading, setLoading] = useState(true);
  const [streamConnected, setStreamConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadState = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const event = await fetchActiveEvent();
      setActiveEvent(event);
      setRaffleState(event ? await fetchRaffleState(event.id) : null);
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to load raffle")));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadState();
  }, [loadState]);

  useEffect(() => {
    if (!activeEvent) return;

    const controller = new AbortController();
    setStreamConnected(false);
    void connectRaffleStream({
      eventId: activeEvent.id,
      signal: controller.signal,
      onEvent: (_event, data) => {
        setRaffleState(data);
        setStreamConnected(true);
      },
    }).catch((err) => {
      if (!controller.signal.aborted) {
        setStreamConnected(false);
        setError(getErrorMessage(err, t("Live raffle stream disconnected")));
      }
    });

    return () => controller.abort();
  }, [activeEvent, t]);

  if (loading) return <Text>{t("Loading raffle…")}</Text>;

  const session = raffleState?.session ?? null;
  const currentMovie = raffleState?.currentMovie ?? null;
  const presentedMovies = raffleState?.presentedMovies ?? [];

  return (
    <Stack gap={6} minW={0}>
      <Flex justify="space-between" align="flex-start" flexWrap="wrap" gap={4} minW={0}>
        <Box minW={0}>
          <Text color="ui.accent" fontWeight={800} textTransform="uppercase" letterSpacing="0.12em" fontSize="xs">
            {t("Live movie raffle")}
          </Text>
          <Heading size="lg" mt={2} overflowWrap="anywhere">
            {activeEvent ? activeEvent.name : t("No active event")}
          </Heading>
          <Text color="ui.text" mt={1} overflowWrap="anywhere">
            {t("Watch the next movie raffle live as it happens.")}
          </Text>
        </Box>
        <Stack direction={{ base: "column", sm: "row" }} gap={3} align="stretch">
          <Badge colorPalette={streamConnected ? "green" : "gray"} alignSelf={{ base: "stretch", sm: "center" }} px={3} py={2} textAlign="center">
            {streamConnected ? t("Live connected") : t("Connecting")}
          </Badge>
          <Button variant="subtle" onClick={loadState}>{t("Refresh")}</Button>
        </Stack>
      </Flex>

      {error && (
        <Card.Root bg="ui.error.bg" borderColor="ui.error.border" p={4}>
          <Stack gap={3}>
            <Text color="ui.error.text" overflowWrap="anywhere">{error}</Text>
            <Button size="sm" variant="subtle" alignSelf={{ base: "stretch", sm: "flex-start" }} onClick={loadState}>
              {t("Retry")}
            </Button>
          </Stack>
        </Card.Root>
      )}

      {!activeEvent && !error && (
        <Card.Root p={8} textAlign="center">
          <Heading size="md" mb={2}>{t("No active event")}</Heading>
          <Text color="ui.text" overflowWrap="anywhere">{t("An admin needs to activate an event before raffles can be shown.")}</Text>
        </Card.Root>
      )}

      {activeEvent && session && <RaffleWheel key={session.id} session={session} />}

      {activeEvent && !session && (
        <Card.Root p={8} textAlign="center" borderColor="ui.border" boxShadow="soft">
          <Heading size="md" mb={2}>{t("Waiting for the next raffle")}</Heading>
          <Text color="ui.text" overflowWrap="anywhere">{t("The wheel will appear here when an admin starts the live raffle.")}</Text>
        </Card.Root>
      )}

      {currentMovie && (
        <Card.Root p={{ base: 4, md: 5 }} bg="ui.accent.bg" borderColor="ui.border" minW={0}>
          <Flex gap={4} align="flex-start" direction={{ base: "column", sm: "row" }} minW={0}>
            {shouldShowCurrentMovieThumbnail(currentMovie) && <CurrentMovieThumbnail movie={currentMovie} />}
            <Box minW={0} flex="1">
              <Text fontSize="sm" color="ui.text" fontWeight={700}>{t("Current movie · #{{order}}", { order: currentMovie.presentedOrder })}</Text>
              <Heading size="md" mt={2} overflowWrap="anywhere">{currentMovie.movie.title}</Heading>
              <Text color="ui.text" mt={1} overflowWrap="anywhere">
                {currentMovie.movie.durationMinutes ? `${currentMovie.movie.durationMinutes} min · ` : ""}
                {currentMovie.movie.format ? `${currentMovie.movie.format} · ` : ""}{t("Status: {{status}}", { status: currentMovie.status })}
              </Text>
            </Box>
          </Flex>
        </Card.Root>
      )}

      {presentedMovies.length > 0 && (
        <Card.Root p={{ base: 4, md: 5 }} borderColor="ui.border" boxShadow="soft" minW={0}>
          <Heading size="md" mb={4} overflowWrap="anywhere">{t("Presented movies")}</Heading>
          <Table.ScrollArea w="full" maxW="full" overflowX="auto">
            <Table.Root size="sm" minW="720px">
              <Table.Header>
                <Table.Row>
                  <Table.ColumnHeader>#</Table.ColumnHeader>
                  <Table.ColumnHeader>{t("Title")}</Table.ColumnHeader>
                  <Table.ColumnHeader>{t("Status")}</Table.ColumnHeader>
                  <Table.ColumnHeader>{t("Presented at")}</Table.ColumnHeader>
                  <Table.ColumnHeader>{t("Ended at")}</Table.ColumnHeader>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {presentedMovies.map((movie) => (
                  <Table.Row key={movie.id}>
                    <Table.Cell>{movie.presentedOrder}</Table.Cell>
                    <Table.Cell fontWeight={700} maxW="280px" overflowWrap="anywhere">{movie.movie.title}</Table.Cell>
                    <Table.Cell><Badge colorPalette={statusColor(movie.status)}>{movie.status}</Badge></Table.Cell>
                    <Table.Cell>{formatDate(movie.presentedAt, locale)}</Table.Cell>
                    <Table.Cell>{formatDate(movie.endedAt, locale)}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          </Table.ScrollArea>
        </Card.Root>
      )}
    </Stack>
  );
}
