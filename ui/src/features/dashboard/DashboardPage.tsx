import type { ActiveEventParticipationStatus, FoodMenuOutput } from "@umf/shared/events";
import { Button, Card, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/useAuth";
import { EventHero } from "./EventHero";
import { MovieSubmissionCard } from "./MovieSubmissionCard";
import { ParticipationCard } from "./ParticipationCard";
import {
  createMovieSubmission,
  deleteMovieSubmission,
  fetchActiveEventParticipation,
  saveParticipation,
  updateMovieSubmission,
} from "./api";
import { buildEventDays, getErrorMessage } from "./dashboardHelpers";
import { ActiveFoodMenuCard } from "../food-menu/ActiveFoodMenuCard";
import { fetchActiveFoodMenu } from "../food-menu/api";
import { emptyMovieForm, emptyParticipationForm, type MovieForm, type ParticipationForm } from "./types";
import { useLocalization } from "../localization/LocalizationProvider";

export function DashboardPage() {
  const { user } = useAuth();
  const { t } = useLocalization();
  const [status, setStatus] = useState<ActiveEventParticipationStatus | null>(null);
  const [activeFoodMenu, setActiveFoodMenu] = useState<FoodMenuOutput | null>(null);
  const [participationForm, setParticipationForm] = useState<ParticipationForm>(emptyParticipationForm);
  const [movieForm, setMovieForm] = useState<MovieForm>(emptyMovieForm);
  const [loading, setLoading] = useState(true);
  const [savingParticipation, setSavingParticipation] = useState(false);
  const [savingMovie, setSavingMovie] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchActiveEventParticipation();
      setStatus(result);
      setActiveFoodMenu(result ? await fetchActiveFoodMenu(result.event.id) : null);
      setParticipationForm(
        result?.participation
          ? {
              attendance: result.participation.attendance ?? "",
              foodParticipation: result.participation.foodParticipation ?? "",
              participatingDays: result.participation.participatingDays,
            }
          : emptyParticipationForm,
      );
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to load active event")));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const eventDays = useMemo(
    () => (status ? buildEventDays(status.event.startDate, status.event.endDate) : []),
    [status],
  );

  const hasParticipation = Boolean(status?.participation);
  const isOngoing = Boolean(status?.event.ongoing);
  const canSubmitMovies = Boolean(status && hasParticipation && !isOngoing);
  const existingMovieSubmission = status?.movieSubmissions[0] ?? null;
  const hasMovieSubmission = Boolean(existingMovieSubmission);
  const movieDurationMinutes = movieForm.durationMinutes.trim() ? Number(movieForm.durationMinutes) : null;
  const movieFormValid = movieForm.title.trim().length > 0 && (movieDurationMinutes === null || (Number.isInteger(movieDurationMinutes) && movieDurationMinutes > 0));
  const participationFormValid = participationForm.participatingDays.length > 0;

  const setDayChecked = (day: string, checked: boolean) => {
    setParticipationForm((current) => ({
      ...current,
      participatingDays: checked
        ? current.participatingDays.includes(day)
          ? current.participatingDays
          : [...current.participatingDays, day]
        : current.participatingDays.filter((selected) => selected !== day),
    }));
  };

  const handleSaveParticipation = async () => {
    if (!participationFormValid || !status || isOngoing) return;

    setSavingParticipation(true);
    setError(null);
    setNotice(null);
    try {
      const result = await saveParticipation({
        attendance: participationForm.attendance.trim() || null,
        foodParticipation: participationForm.foodParticipation.trim() || null,
        participatingDays: participationForm.participatingDays,
      });
      setStatus((current) =>
        current ? { ...current, participation: result.data } : current,
      );
      setNotice(t("Participation details saved."));
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to save participation details")));
    } finally {
      setSavingParticipation(false);
    }
  };

  const handleSaveMovie = async () => {
    if (!status || !movieFormValid || isOngoing) return;

    setSavingMovie(true);
    setError(null);
    setNotice(null);
    try {
      const payload = {
        title: movieForm.title.trim(),
        imdbId: movieForm.imdbId.trim() || null,
        format: movieForm.format.trim() || null,
        durationMinutes: movieDurationMinutes,
      };
      const submissionId = movieForm.id ?? existingMovieSubmission?.id;
      const result = submissionId
        ? await updateMovieSubmission(status.event.id, submissionId, payload)
        : await createMovieSubmission(status.event.id, payload);

      setStatus((current) => {
        if (!current) return current;
        const exists = current.movieSubmissions.some((movie) => movie.id === result.data.id);
        return {
          ...current,
          movieSubmissions: exists
            ? current.movieSubmissions.map((movie) => (movie.id === result.data.id ? result.data : movie))
            : [result.data, ...current.movieSubmissions],
        };
      });
      setMovieForm(emptyMovieForm);
      setNotice(submissionId ? t("Movie updated.") : t("Movie submitted."));
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to save movie submission")));
    } finally {
      setSavingMovie(false);
    }
  };

  const handleDeleteMovie = async (submissionId: number) => {
    if (!status || isOngoing) return;

    setError(null);
    setNotice(null);
    try {
      await deleteMovieSubmission(status.event.id, submissionId);
      setStatus((current) =>
        current
          ? {
              ...current,
              movieSubmissions: current.movieSubmissions.filter((movie) => movie.id !== submissionId),
            }
          : current,
      );
      if (movieForm.id === submissionId) setMovieForm(emptyMovieForm);
      setNotice(t("Movie submission deleted."));
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to delete movie submission")));
    }
  };

  if (loading) return <Text>{t("Loading dashboard…")}</Text>;

  return (
    <Stack gap={6} minW={0}>
      <EventHero status={status} raffleTickets={user?.raffleTickets ?? 0} />

      {notice && (
        <Card.Root bg="ui.success.bg" borderColor="ui.success.border" p={4}>
          <Text color="ui.success.text" overflowWrap="anywhere">{notice}</Text>
        </Card.Root>
      )}

      {error && (
        <Card.Root bg="ui.error.bg" borderColor="ui.error.border" p={4}>
          <Stack gap={3}>
            <Text color="ui.error.text" overflowWrap="anywhere">{error}</Text>
            <Button size="sm" variant="subtle" alignSelf={{ base: "stretch", sm: "flex-start" }} onClick={loadStatus}>
              {t("Retry")}
            </Button>
          </Stack>
        </Card.Root>
      )}

      {status && <ActiveFoodMenuCard menu={activeFoodMenu} compact showLink />}

      {status && (
        <SimpleGrid columns={{ base: 1, lg: 2 }} gap={6} alignItems="start">
          <ParticipationCard
            eventDays={eventDays}
            form={participationForm}
            hasParticipation={hasParticipation}
            isValid={participationFormValid}
            saving={savingParticipation}
            onFormChange={setParticipationForm}
            onDayChecked={setDayChecked}
            onSave={handleSaveParticipation}
            locked={isOngoing}
          />

          <MovieSubmissionCard
            submissions={status.movieSubmissions}
            canSubmitMovies={canSubmitMovies}
            hasMovieSubmission={hasMovieSubmission}
            movieForm={movieForm}
            isMovieFormValid={movieFormValid}
            savingMovie={savingMovie}
            onMovieFormChange={setMovieForm}
            onSaveMovie={handleSaveMovie}
            onDeleteMovie={(submissionId) => void handleDeleteMovie(submissionId)}
            locked={isOngoing}
          />
        </SimpleGrid>
      )}
    </Stack>
  );
}
