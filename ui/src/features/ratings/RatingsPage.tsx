import type { ActiveEventParticipationStatus, RateableMovieRatingOutput } from "@umf/shared/events";
import { Button, Card, Stack, Text } from "@chakra-ui/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchActiveEventParticipation } from "../dashboard/api";
import { fetchMyMovieRatings, saveMyMovieRatings } from "./api";
import { MovieRatingsCard } from "./MovieRatingsCard";
import { RatingsHeader } from "./RatingsHeader";
import { buildRatingForm, getErrorMessage } from "./ratingsHelpers";
import type { RatingCategory, RatingFormValue } from "./types";
import { useLocalization } from "../localization/LocalizationProvider";

export function RatingsPage() {
  const { t } = useLocalization();
  const [status, setStatus] = useState<ActiveEventParticipationStatus | null>(null);
  const [movies, setMovies] = useState<RateableMovieRatingOutput[]>([]);
  const [ratings, setRatings] = useState<Record<number, RatingFormValue>>({});
  const [loading, setLoading] = useState(true);
  const [editingRatingKey, setEditingRatingKey] = useState<string | null>(null);
  const [savingRatingKey, setSavingRatingKey] = useState<string | null>(null);
  const [savingRefrainedMovieId, setSavingRefrainedMovieId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadRatings = useCallback(async () => {
    setLoading(true);
    setEditingRatingKey(null);
    setSavingRatingKey(null);
    setSavingRefrainedMovieId(null);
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
      setError(getErrorMessage(err, t("Failed to load movie ratings")));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadRatings();
  }, [loadRatings]);

  const canRate = Boolean(status?.participation);
  const hasMovies = movies.length > 0;
  const badgeLabel = status?.event.name ?? t("No active event");

  const savedRatings = useMemo(() => buildRatingForm(movies), [movies]);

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
          bestMovieRating: refrained ? 0 : existing.bestMovieRating,
          bestAtmosphereRating: refrained ? 0 : existing.bestAtmosphereRating,
          refrained,
        },
      };
    });
  };

  const getRatingEditKey = (presentedMovieId: number, category: RatingCategory) => `${presentedMovieId}:${category}`;

  const isRatingEditing = (presentedMovieId: number, category: RatingCategory) => (
    editingRatingKey === getRatingEditKey(presentedMovieId, category)
  );

  const isRatingSaving = (presentedMovieId: number, category: RatingCategory) => (
    savingRatingKey === getRatingEditKey(presentedMovieId, category)
  );

  const isMovieRefrainedSaving = (presentedMovieId: number) => savingRefrainedMovieId === presentedMovieId;

  const isRatingChanged = (presentedMovieId: number, category: RatingCategory) => {
    const current = ratings[presentedMovieId] ?? {
      bestMovieRating: 0,
      bestAtmosphereRating: 0,
      refrained: false,
    };
    const saved = savedRatings[presentedMovieId] ?? {
      bestMovieRating: 0,
      bestAtmosphereRating: 0,
      refrained: false,
    };

    return !current.refrained && current[category] !== saved[category];
  };

  const handleEditRating = (presentedMovieId: number, category: RatingCategory) => {
    setEditingRatingKey(getRatingEditKey(presentedMovieId, category));
    setError(null);
    setNotice(null);
  };

  const handleDiscardRating = (presentedMovieId: number, category: RatingCategory) => {
    const saved = savedRatings[presentedMovieId];
    if (saved) {
      setRatings((current) => {
        const existing = current[presentedMovieId] ?? saved;
        return {
          ...current,
          [presentedMovieId]: {
            ...existing,
            [category]: saved[category],
          },
        };
      });
    }
    setEditingRatingKey(null);
  };

  const handleSaveRating = async (presentedMovieId: number, category: RatingCategory) => {
    if (!status || !canRate || !hasMovies || savingRatingKey || savingRefrainedMovieId) return;

    const input = ratingInputs.find((rating) => rating.presentedMovieId === presentedMovieId);
    if (!input) return;

    const key = getRatingEditKey(presentedMovieId, category);
    setSavingRatingKey(key);
    setError(null);
    setNotice(null);

    try {
      const updated = await saveMyMovieRatings(status.event.id, { ratings: [input] });
      const updatedRatings = buildRatingForm(updated);
      setMovies(updated);
      setRatings((current) => ({
        ...current,
        [presentedMovieId]: updatedRatings[presentedMovieId] ?? current[presentedMovieId],
      }));
      setEditingRatingKey(null);
      setNotice(t("Movie rating saved."));
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to save movie rating")));
    } finally {
      setSavingRatingKey(null);
    }
  };

  const handleMarkMovieRefrained = async (presentedMovieId: number) => {
    if (!status || !canRate || !hasMovies || editingRatingKey || savingRatingKey || savingRefrainedMovieId) return;

    const previous = ratings[presentedMovieId] ?? savedRatings[presentedMovieId] ?? {
      bestMovieRating: 0,
      bestAtmosphereRating: 0,
      refrained: false,
    };

    setSavingRefrainedMovieId(presentedMovieId);
    setMovieRefrained(presentedMovieId, true);
    setError(null);
    setNotice(null);

    try {
      const updated = await saveMyMovieRatings(status.event.id, {
        ratings: [{
          presentedMovieId,
          bestMovieRating: null,
          bestAtmosphereRating: null,
          refrained: true,
        }],
      });
      const updatedRatings = buildRatingForm(updated);
      setMovies(updated);
      setRatings((current) => ({
        ...current,
        [presentedMovieId]: updatedRatings[presentedMovieId] ?? current[presentedMovieId],
      }));
      setNotice(t("Movie marked as not seen."));
    } catch (err) {
      setRatings((current) => ({
        ...current,
        [presentedMovieId]: previous,
      }));
      setError(getErrorMessage(err, t("Failed to save movie rating")));
    } finally {
      setSavingRefrainedMovieId(null);
    }
  };

  return (
    <Stack gap={6} minW={0}>
      <RatingsHeader hasStatus={Boolean(status)} badgeLabel={badgeLabel} />

      {error && (
        <Card.Root bg="ui.error.bg" borderColor="ui.error.border" p={4}>
          <Stack gap={3}>
            <Text color="ui.error.text" overflowWrap="anywhere">{error}</Text>
            <Button size="sm" variant="subtle" alignSelf={{ base: "stretch", sm: "flex-start" }} onClick={loadRatings}> 
              {t("Retry")}
            </Button>
          </Stack>
        </Card.Root>
      )}

      {notice && (
        <Card.Root bg="ui.success.bg" borderColor="ui.success.border" p={4}>
          <Text color="ui.success.text" overflowWrap="anywhere">{notice}</Text>
        </Card.Root>
      )}

      <MovieRatingsCard
        loading={loading}
        hasStatus={Boolean(status)}
        canRate={canRate}
        hasMovies={hasMovies}
        movies={movies}
        ratings={ratings}
        ratingActionInProgress={savingRatingKey !== null || savingRefrainedMovieId !== null}
        hasRatingEditInProgress={editingRatingKey !== null}
        isRatingEditing={isRatingEditing}
        isRatingSaving={isRatingSaving}
        isRatingChanged={isRatingChanged}
        isMovieRefrainedSaving={isMovieRefrainedSaving}
        onSetMovieRating={setMovieRating}
        onSetMovieRefrained={setMovieRefrained}
        onMarkMovieRefrained={handleMarkMovieRefrained}
        onEditRating={handleEditRating}
        onSaveRating={handleSaveRating}
        onDiscardRating={handleDiscardRating}
      />
    </Stack>
  );
}
