import type { CalculatedMovieRatingListOutput, CalculatedMovieRatingOutput } from "@umf/shared/events";
import { Badge, Box, Button, Card, Flex, Heading, NativeSelect, Stack, Table, Text } from "@chakra-ui/react";
import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from "react";
import { fetchEvents, type ManagedEvent } from "../events/api";
import { fetchCalculatedMovieRatings } from "./api";
import { getErrorMessage } from "./ratingsHelpers";

type RatingCategoryKey = "bestMovieRating" | "bestAtmosphereRating";

const categoryLabels: Record<RatingCategoryKey, string> = {
  bestMovieRating: "Best movie",
  bestAtmosphereRating: "Best atmosphere",
};

function formatRating(value: number | null): string {
  return value === null ? "—" : value.toFixed(2);
}

function formatDateTime(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function submittedBy(item: CalculatedMovieRatingOutput): string {
  return item.submitterName ?? `User #${item.presentedMovie.movie.userId}`;
}

function rankedByCategory(
  items: CalculatedMovieRatingListOutput,
  category: RatingCategoryKey,
): CalculatedMovieRatingOutput[] {
  return [...items]
    .filter((item) => item[category].average !== null)
    .sort((a, b) => {
      const averageDiff = (b[category].average ?? -1) - (a[category].average ?? -1);
      if (averageDiff !== 0) return averageDiff;

      const countDiff = b[category].count - a[category].count;
      if (countDiff !== 0) return countDiff;

      return a.presentedMovie.presentedOrder - b.presentedMovie.presentedOrder;
    });
}

function RatingValue({ value, count }: { value: number | null; count: number }) {
  return (
    <Stack gap={0} minW={0}>
      <Text fontWeight={700}>{formatRating(value)}</Text>
      <Text fontSize="xs" color="ui.text.muted">
        {count} vote{count === 1 ? "" : "s"}
      </Text>
    </Stack>
  );
}

function RankingCard({
  title,
  category,
  items,
}: {
  title: string;
  category: RatingCategoryKey;
  items: CalculatedMovieRatingOutput[];
}) {
  const topItems = items.slice(0, 5);

  return (
    <Card.Root p={5} flex="1 1 320px">
      <Stack gap={4}>
        <Box>
          <Heading size="md">{title}</Heading>
          <Text color="ui.text.muted" fontSize="sm">
            Ranked by calculated average rating.
          </Text>
        </Box>

        {topItems.length === 0 ? (
          <Text color="ui.text.muted">No ratings in this category yet.</Text>
        ) : (
          <Stack gap={3}>
            {topItems.map((item, index) => (
              <Flex key={item.presentedMovie.id} gap={3} align="flex-start" minW={0}>
                <Badge colorPalette={index === 0 ? "umf" : "gray"} flexShrink={0}>
                  #{index + 1}
                </Badge>
                <Box minW={0} flex={1}>
                  <Text fontWeight={700} overflowWrap="anywhere">
                    {item.presentedMovie.movie.title}
                  </Text>
                  <Text color="ui.text.muted" fontSize="sm" overflowWrap="anywhere">
                    {formatRating(item[category].average)} · {item[category].count} vote{item[category].count === 1 ? "" : "s"} · {submittedBy(item)}
                  </Text>
                </Box>
              </Flex>
            ))}
          </Stack>
        )}
      </Stack>
    </Card.Root>
  );
}

function RatingsTable({ items }: { items: CalculatedMovieRatingListOutput }) {
  return (
    <Card.Root p={0} overflow="hidden">
      <Box p={5} borderBottom="1px solid" borderColor="ui.border">
        <Heading size="md">All presented movies</Heading>
        <Text color="ui.text.muted" fontSize="sm">
          Calculated averages ignore “not seen” responses. Total responses include rated and not-seen entries.
        </Text>
      </Box>

      <Box overflowX="auto">
        <Table.Root size="md" minW="980px">
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Order</Table.ColumnHeader>
              <Table.ColumnHeader>Movie</Table.ColumnHeader>
              <Table.ColumnHeader>Submitter</Table.ColumnHeader>
              <Table.ColumnHeader>{categoryLabels.bestMovieRating}</Table.ColumnHeader>
              <Table.ColumnHeader>{categoryLabels.bestAtmosphereRating}</Table.ColumnHeader>
              <Table.ColumnHeader>Responses</Table.ColumnHeader>
              <Table.ColumnHeader>Ended</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {items.map((item) => (
              <Table.Row key={item.presentedMovie.id}>
                <Table.Cell>#{item.presentedMovie.presentedOrder}</Table.Cell>
                <Table.Cell maxW="280px">
                  <Text fontWeight={700} overflowWrap="anywhere">{item.presentedMovie.movie.title}</Text>
                  <Text color="ui.text.muted" fontSize="sm" overflowWrap="anywhere">
                    {item.presentedMovie.movie.durationMinutes ? `${item.presentedMovie.movie.durationMinutes} min` : "Duration unknown"}
                    {item.presentedMovie.movie.format ? ` · ${item.presentedMovie.movie.format}` : " · No format"}
                  </Text>
                </Table.Cell>
                <Table.Cell maxW="220px" overflowWrap="anywhere">{submittedBy(item)}</Table.Cell>
                <Table.Cell>
                  <RatingValue value={item.bestMovieRating.average} count={item.bestMovieRating.count} />
                </Table.Cell>
                <Table.Cell>
                  <RatingValue value={item.bestAtmosphereRating.average} count={item.bestAtmosphereRating.count} />
                </Table.Cell>
                <Table.Cell>
                  <Stack gap={0}>
                    <Text fontWeight={700}>{item.ratingCount}</Text>
                    <Text fontSize="xs" color="ui.text.muted">
                      {item.refrainedCount} not seen
                    </Text>
                  </Stack>
                </Table.Cell>
                <Table.Cell>{formatDateTime(item.presentedMovie.endedAt)}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Box>
    </Card.Root>
  );
}

export function AdminMovieRatingsPage() {
  const [events, setEvents] = useState<ManagedEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [ratings, setRatings] = useState<CalculatedMovieRatingListOutput>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingRatings, setLoadingRatings] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedEvent = useMemo(
    () => events.find((event) => event.id === selectedEventId) ?? null,
    [events, selectedEventId],
  );

  const bestMovieRanking = useMemo(
    () => rankedByCategory(ratings, "bestMovieRating"),
    [ratings],
  );

  const bestAtmosphereRanking = useMemo(
    () => rankedByCategory(ratings, "bestAtmosphereRating"),
    [ratings],
  );

  const totalResponses = useMemo(
    () => ratings.reduce((sum, item) => sum + item.ratingCount, 0),
    [ratings],
  );

  const loadEvents = useCallback(async () => {
    setLoadingEvents(true);
    setError(null);

    try {
      const fetchedEvents = await fetchEvents();
      setEvents(fetchedEvents);
      setSelectedEventId((current) => current ?? fetchedEvents.find((event) => event.active)?.id ?? fetchedEvents[0]?.id ?? null);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load events"));
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  const loadRatings = useCallback(async (eventId: number) => {
    setLoadingRatings(true);
    setError(null);

    try {
      setRatings(await fetchCalculatedMovieRatings(eventId));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load calculated movie ratings"));
      setRatings([]);
    } finally {
      setLoadingRatings(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  useEffect(() => {
    if (selectedEventId) void loadRatings(selectedEventId);
    else setRatings([]);
  }, [loadRatings, selectedEventId]);

  const handleEventChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextEventId = Number(event.target.value);
    setSelectedEventId(Number.isInteger(nextEventId) && nextEventId > 0 ? nextEventId : null);
  };

  const loading = loadingEvents || loadingRatings;

  return (
    <Stack gap={6} minW={0}>
      <Flex justify="space-between" align="flex-start" flexWrap="wrap" gap={4} minW={0}>
        <Box minW={0}>
          <Heading size="lg" overflowWrap="anywhere">Movie rating results</Heading>
          <Text color="ui.text.muted" mt={1} overflowWrap="anywhere">
            Review calculated movie ratings for best movie and best atmosphere categories.
          </Text>
        </Box>
        <Button variant="subtle" onClick={loadEvents} loading={loading} w={{ base: "full", sm: "auto" }}>
          Refresh
        </Button>
      </Flex>

      {error && (
        <Card.Root bg="ui.error.bg" borderColor="ui.error.border" p={4}>
          <Stack gap={3}>
            <Text color="ui.error.text" overflowWrap="anywhere">{error}</Text>
            <Button size="sm" variant="subtle" alignSelf={{ base: "stretch", sm: "flex-start" }} onClick={loadEvents}>
              Retry
            </Button>
          </Stack>
        </Card.Root>
      )}

      <Card.Root p={5}>
        <Flex gap={4} align={{ base: "stretch", md: "end" }} flexDirection={{ base: "column", md: "row" }}>
          <Box flex={1} minW={0}>
            <Text fontWeight={700} mb={2}>Event</Text>
            <NativeSelect.Root disabled={loadingEvents || events.length === 0}>
              <NativeSelect.Field
                value={selectedEventId?.toString() ?? ""}
                onChange={handleEventChange}
              >
                {events.length === 0 ? (
                  <option value="">No events</option>
                ) : (
                  events.map((event) => (
                    <option key={event.id} value={event.id}>
                      {event.name}{event.active ? " (active)" : ""}
                    </option>
                  ))
                )}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Box>
          {selectedEvent && (
            <Badge colorPalette={selectedEvent.active ? "umf" : "gray"} alignSelf={{ base: "stretch", md: "center" }} px={3} py={2} textAlign="center">
              {selectedEvent.active ? "Active event" : "Past event"}
            </Badge>
          )}
        </Flex>
      </Card.Root>

      {loading && <Text>Loading movie rating results…</Text>}

      {!loading && !selectedEvent && !error && (
        <Card.Root p={8} textAlign="center">
          <Heading size="md" mb={2}>No events available</Heading>
          <Text color="ui.text.muted">Create an event before checking movie rating results.</Text>
        </Card.Root>
      )}

      {!loading && selectedEvent && ratings.length === 0 && !error && (
        <Card.Root p={8} textAlign="center">
          <Heading size="md" mb={2}>No presented movies yet</Heading>
          <Text color="ui.text.muted">Calculated ratings will appear after movies have been presented.</Text>
        </Card.Root>
      )}

      {!loading && ratings.length > 0 && (
        <>
          <Flex gap={4} flexWrap="wrap">
            <Card.Root p={5} flex="1 1 180px">
              <Text color="ui.text.muted" fontSize="sm">Presented movies</Text>
              <Heading size="lg">{ratings.length}</Heading>
            </Card.Root>
            <Card.Root p={5} flex="1 1 180px">
              <Text color="ui.text.muted" fontSize="sm">Total responses</Text>
              <Heading size="lg">{totalResponses}</Heading>
            </Card.Root>
            <Card.Root p={5} flex="1 1 180px">
              <Text color="ui.text.muted" fontSize="sm">Best movie leader</Text>
              <Heading size="md" overflowWrap="anywhere">{bestMovieRanking[0]?.presentedMovie.movie.title ?? "—"}</Heading>
            </Card.Root>
            <Card.Root p={5} flex="1 1 180px">
              <Text color="ui.text.muted" fontSize="sm">Best atmosphere leader</Text>
              <Heading size="md" overflowWrap="anywhere">{bestAtmosphereRanking[0]?.presentedMovie.movie.title ?? "—"}</Heading>
            </Card.Root>
          </Flex>

          <Flex gap={4} flexWrap="wrap">
            <RankingCard title={categoryLabels.bestMovieRating} category="bestMovieRating" items={bestMovieRanking} />
            <RankingCard title={categoryLabels.bestAtmosphereRating} category="bestAtmosphereRating" items={bestAtmosphereRanking} />
          </Flex>

          <RatingsTable items={ratings} />
        </>
      )}
    </Stack>
  );
}
