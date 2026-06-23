import type { ActiveEventParticipationStatus, RateableMovieRatingOutput } from "@umf/shared/events";
import { Badge, Box, Button, Card, Flex, Heading, Stack, Text } from "@chakra-ui/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MovieRatingTrack } from "../../components/MovieRatingTrack";
import { FilmCheckbox } from "../../components/FilmCheckbox";
import { fetchActiveEventParticipation } from "../dashboard/api";
import { fetchMyMovieRatings, saveMyMovieRatings } from "./api";

type RatingFormValue = {
  rating: number;
  refrained: boolean;
};

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function buildRatingForm(items: RateableMovieRatingOutput[]): Record<number, RatingFormValue> {
  return Object.fromEntries(
    items.map((item) => [
      item.presentedMovie.id,
      {
        rating: item.rating?.rating ?? 0,
        refrained: item.rating?.refrained ?? false,
      },
    ]),
  );
}

export function RatingsPage() {
  const [status, setStatus] = useState<ActiveEventParticipationStatus | null>(null);
  const [movies, setMovies] = useState<RateableMovieRatingOutput[]>([]);
  const [ratings, setRatings] = useState<Record<number, RatingFormValue>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadRatings = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      const activeStatus = await fetchActiveEventParticipation();
      setStatus(activeStatus);

      if (!activeStatus?.participation) {
        setMovies([]);
        setRatings({});
        return;
      }

      const ratingItems = await fetchMyMovieRatings(activeStatus.event.id);
      setMovies(ratingItems);
      setRatings(buildRatingForm(ratingItems));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load movie ratings"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRatings();
  }, [loadRatings]);

  const canRate = Boolean(status?.participation);
  const hasMovies = movies.length > 0;
  const badgeLabel = status?.event.name ?? "No active event";

  const ratingInputs = useMemo(
    () => movies.map((item) => {
      const value = ratings[item.presentedMovie.id] ?? { rating: 0, refrained: false };
      return {
        presentedMovieId: item.presentedMovie.id,
        rating: value.refrained ? null : value.rating,
        refrained: value.refrained,
      };
    }),
    [movies, ratings],
  );

  const setMovieRating = (presentedMovieId: number, rating: number) => {
    setRatings((current) => ({
      ...current,
      [presentedMovieId]: {
        rating,
        refrained: false,
      },
    }));
  };

  const setMovieRefrained = (presentedMovieId: number, refrained: boolean) => {
    setRatings((current) => {
      const existing = current[presentedMovieId] ?? { rating: 0, refrained: false };
      return {
        ...current,
        [presentedMovieId]: {
          ...existing,
          refrained,
        },
      };
    });
  };

  const handleSave = async () => {
    if (!status || !canRate || !hasMovies) return;

    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const updated = await saveMyMovieRatings(status.event.id, { ratings: ratingInputs });
      setMovies(updated);
      setRatings(buildRatingForm(updated));
      setNotice("Movie ratings saved.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save movie ratings"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Stack gap={6}>
      <Flex
        align={{ base: "flex-start", md: "center" }}
        direction={{ base: "column", md: "row" }}
        justify="space-between"
        gap={4}
      >
        <Box>
          <Heading size="2xl">Ratings</Heading>
          <Text color="ui.muted" mt={2}>
            Rate watched movies for the active festival event, or mark movies you did not see.
          </Text>
        </Box>

        <Badge colorPalette={status ? "umf" : "gray"} variant="subtle" px={3} py={1} borderRadius="full">
          {badgeLabel}
        </Badge>
      </Flex>

      {error && (
        <Card.Root bg="red.50" borderColor="red.200" p={4}>
          <Stack gap={3}>
            <Text color="red.800">{error}</Text>
            <Button size="sm" variant="subtle" alignSelf="flex-start" onClick={loadRatings}>
              Retry
            </Button>
          </Stack>
        </Card.Root>
      )}

      {notice && (
        <Card.Root bg="green.50" borderColor="green.200" p={4}>
          <Text color="green.800">{notice}</Text>
        </Card.Root>
      )}

      <Card.Root>
        <Card.Header>
          <Heading size="lg">Movie ratings</Heading>
          <Text color="ui.muted">
            Ratings use 0.25 increments from 0 to 5. Movies become available after they have been presented.
          </Text>
        </Card.Header>

        <Card.Body>
          {loading ? (
            <Text color="ui.muted">Loading ratings…</Text>
          ) : !status ? (
            <Text color="ui.muted">There is no active festival event right now.</Text>
          ) : !canRate ? (
            <Text color="ui.muted">Add your active event participation before rating movies.</Text>
          ) : !hasMovies ? (
            <Text color="ui.muted">No presented movies are ready for ratings yet.</Text>
          ) : (
            <Stack gap={5}>
              {movies.map((item) => {
                const movie = item.presentedMovie.movie;
                const value = ratings[item.presentedMovie.id] ?? { rating: 0, refrained: false };

                return (
                  <Card.Root key={item.presentedMovie.id} variant="outline">
                    <Card.Body>
                      <Stack gap={4}>
                        <Box>
                          <Heading size="md">{movie.title}</Heading>
                          <Text color="ui.muted" fontSize="sm">
                            Presented #{item.presentedMovie.presentedOrder}
                            {item.presentedMovie.endedAt ? ` · Ended ${formatDateTime(item.presentedMovie.endedAt)}` : null}
                            {item.submitterName ? ` · Submitted by ${item.submitterName}` : null}
                          </Text>
                        </Box>

                        <MovieRatingTrack
                          value={value.rating}
                          onChange={(nextValue) => setMovieRating(item.presentedMovie.id, nextValue)}
                          name={`movie-${item.presentedMovie.id}-rating`}
                          ariaLabel={`Rating for ${movie.title}`}
                          disabled={saving || value.refrained}
                        />

                        <FilmCheckbox
                          checked={value.refrained}
                          disabled={saving}
                          onChange={(event) => setMovieRefrained(item.presentedMovie.id, event.currentTarget.checked)}
                          label="I did not see this movie"
                        />
                      </Stack>
                    </Card.Body>
                  </Card.Root>
                );
              })}
            </Stack>
          )}
        </Card.Body>

        <Card.Footer justifyContent="flex-end">
          <Button
            colorPalette="umf"
            loading={saving}
            disabled={loading || saving || !canRate || !hasMovies}
            onClick={handleSave}
          >
            Save ratings
          </Button>
        </Card.Footer>
      </Card.Root>
    </Stack>
  );
}
