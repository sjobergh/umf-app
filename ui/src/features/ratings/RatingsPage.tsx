import type { ActiveEventParticipationStatus, RateableMovieRatingOutput } from "@umf/shared/events";
import { Button, Card, Stack, Text } from "@chakra-ui/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchActiveEventParticipation } from "../dashboard/api";
import { fetchMyMovieRatings, saveMyMovieRatings } from "./api";
import { MovieRatingsCard } from "./MovieRatingsCard";
import { RatingsHeader } from "./RatingsHeader";
import { buildRatingForm, getErrorMessage } from "./ratingsHelpers";
import type { RatingCategory, RatingFormValue } from "./types";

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
      const value = ratings[item.presentedMovie.id] ?? {
        bestMovieRating: 0,
        bestAtmosphereRating: 0,
        refrained: false,
      };
      return {
        presentedMovieId: item.presentedMovie.id,
        bestMovieRating: value.refrained ? null : value.bestMovieRating,
        bestAtmosphereRating: value.refrained ? null : value.bestAtmosphereRating,
        refrained: value.refrained,
      };
    }),
    [movies, ratings],
  );

  const setMovieRating = (presentedMovieId: number, category: RatingCategory, rating: number) => {
    setRatings((current) => {
      const existing = current[presentedMovieId] ?? {
        bestMovieRating: 0,
        bestAtmosphereRating: 0,
        refrained: false,
      };

      return {
        ...current,
        [presentedMovieId]: {
          ...existing,
          [category]: rating,
          refrained: false,
        },
      };
    });
  };

  const setMovieRefrained = (presentedMovieId: number, refrained: boolean) => {
    setRatings((current) => {
      const existing = current[presentedMovieId] ?? {
        bestMovieRating: 0,
        bestAtmosphereRating: 0,
        refrained: false,
      };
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
    <Stack gap={6} minW={0}>
      <RatingsHeader hasStatus={Boolean(status)} badgeLabel={badgeLabel} />

      {error && (
        <Card.Root bg="red.50" borderColor="red.200" p={4}>
          <Stack gap={3}>
            <Text color="red.800" overflowWrap="anywhere">{error}</Text>
            <Button size="sm" variant="subtle" alignSelf={{ base: "stretch", sm: "flex-start" }} onClick={loadRatings}> 
              Retry
            </Button>
          </Stack>
        </Card.Root>
      )}

      {notice && (
        <Card.Root bg="green.50" borderColor="green.200" p={4}>
          <Text color="green.800" overflowWrap="anywhere">{notice}</Text>
        </Card.Root>
      )}

      <MovieRatingsCard
        loading={loading}
        hasStatus={Boolean(status)}
        canRate={canRate}
        hasMovies={hasMovies}
        movies={movies}
        ratings={ratings}
        saving={saving}
        onSetMovieRating={setMovieRating}
        onSetMovieRefrained={setMovieRefrained}
        onSave={handleSave}
      />
    </Stack>
  );
}
