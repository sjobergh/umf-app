import type { ActiveEventParticipationStatus, MovieSubmissionOutput } from "@umf/shared/events";
import {
  Box,
  Button,
  Card,
  Checkbox,
  Field,
  Fieldset,
  Flex,
  Heading,
  Input,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
} from "@chakra-ui/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import filmIcon from "../../assets/film_26.png";
import roundIcon from "../../assets/round_26.png";
import {
  createMovieSubmission,
  deleteMovieSubmission,
  fetchActiveEventParticipation,
  saveParticipation,
  updateMovieSubmission,
} from "./api";
import { useAuth } from "../auth/useAuth";

type ParticipationForm = {
  attendance: string;
  foodParticipation: string;
  participatingDays: string[];
};

type MovieForm = {
  id?: number;
  title: string;
  imdbId: string;
  format: string;
};

const emptyParticipationForm: ParticipationForm = {
  attendance: "",
  foodParticipation: "",
  participatingDays: [],
};

const emptyMovieForm: MovieForm = {
  title: "",
  imdbId: "",
  format: "",
};

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function toLocalDateInput(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);

  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 10);
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function buildEventDays(startDate: string, endDate: string): string[] {
  const start = new Date(toLocalDateInput(startDate));
  const end = new Date(toLocalDateInput(endDate));
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return [];

  const days: string[] = [];
  const current = new Date(start);
  while (current <= end && days.length < 31) {
    days.push(current.toISOString().slice(0, 10));
    current.setDate(current.getDate() + 1);
  }
  return days;
}

function movieToForm(movie: MovieSubmissionOutput): MovieForm {
  return {
    id: movie.id,
    title: movie.title,
    imdbId: movie.imdbId ?? "",
    format: movie.format ?? "",
  };
}

export function DashboardPage() {
  const { user } = useAuth();
  const [status, setStatus] = useState<ActiveEventParticipationStatus | null>(null);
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
      setError(getErrorMessage(err, "Failed to load active event"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const eventDays = useMemo(
    () => (status ? buildEventDays(status.event.startDate, status.event.endDate) : []),
    [status],
  );

  const hasParticipation = Boolean(status?.participation);
  const canSubmitMovies = Boolean(status && hasParticipation);
  const existingMovieSubmission = status?.movieSubmissions[0] ?? null;
  const hasMovieSubmission = Boolean(existingMovieSubmission);
  const movieFormValid = movieForm.title.trim().length > 0;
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
    if (!participationFormValid || !status) return;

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
      setNotice("Participation details saved.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save participation details"));
    } finally {
      setSavingParticipation(false);
    }
  };

  const handleSaveMovie = async () => {
    if (!status || !movieFormValid) return;

    setSavingMovie(true);
    setError(null);
    setNotice(null);
    try {
      const payload = {
        title: movieForm.title.trim(),
        imdbId: movieForm.imdbId.trim() || null,
        format: movieForm.format.trim() || null,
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
      setNotice(submissionId ? "Movie submission updated." : "Movie submitted.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save movie submission"));
    } finally {
      setSavingMovie(false);
    }
  };

  const handleDeleteMovie = async (submissionId: number) => {
    if (!status) return;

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
      setNotice("Movie submission deleted.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete movie submission"));
    }
  };

  if (loading) return <Text>Loading dashboard…</Text>;

  return (
    <Stack gap={6}>
      <Card.Root borderRadius="2xl" bg="ui.surface" borderColor="ui.border" boxShadow="soft">
        <Flex direction={{ base: "column", md: "row" }} justify="space-between" gap={6} p={{ base: 6, md: 8 }}>
          <Box maxW="680px">
            <Text color="ui.accent" fontWeight={800} textTransform="uppercase" letterSpacing="0.12em" fontSize="xs">
              Ulvila Movie Festival
            </Text>
            <Heading size={{ base: "2xl", md: "3xl" }} color="ui.text.heading" mt={3} letterSpacing="-0.04em">
              {status ? status.event.name : "No active event"}
            </Heading>
            <Text color="ui.text" fontSize={{ base: "md", md: "lg" }} mt={4} maxW="58ch">
              {status
                ? `${formatDate(status.event.startDate)} – ${formatDate(status.event.endDate)}`
                : "An administrator needs to create and activate an event before participation opens."}
            </Text>
            <Text color="ui.text.heading" fontWeight={700} mt={3}>
              Raffle ticket count: {user?.raffleTickets ?? 0}
            </Text>
          </Box>
          <Flex boxSize={{ base: "112px", md: "156px" }} align="center" justify="center" bg="ui.accent.bg" borderRadius="2xl">
            <img src={roundIcon} alt="UMF round mark" width="128" height="128" />
          </Flex>
        </Flex>
      </Card.Root>

      {notice && (
        <Card.Root bg="green.50" borderColor="green.200" p={4}>
          <Text color="green.800">{notice}</Text>
        </Card.Root>
      )}

      {error && (
        <Card.Root bg="red.50" borderColor="red.200" p={4}>
          <Stack gap={3}>
            <Text color="red.800">{error}</Text>
            <Button size="sm" variant="subtle" alignSelf="flex-start" onClick={loadStatus}>
              Retry
            </Button>
          </Stack>
        </Card.Root>
      )}

      {status && (
        <SimpleGrid columns={{ base: 1, lg: 2 }} gap={6} alignItems="start">
          <Card.Root p={6} borderRadius="2xl" bg="ui.surface" borderColor="ui.border" boxShadow="soft">
            <Stack gap={5}>
              <Box>
                <Heading size="lg">Participation details</Heading>
                <Text color="ui.text.muted" mt={1}>
                  Fill this first. You can return later to edit your details and selected days.
                </Text>
              </Box>

              <Fieldset.Root invalid={!participationFormValid}>
                <Fieldset.Legend>Participating days</Fieldset.Legend>
                <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
                  {eventDays.map((day) => (
                    <Checkbox.Root
                      key={day}
                      id={`participation-day-${day}`}
                      name="participatingDays"
                      value={day}
                      checked={participationForm.participatingDays.includes(day)}
                      onCheckedChange={(details) => setDayChecked(day, details.checked === true)}
                    >
                      <Checkbox.HiddenInput />
                      <Checkbox.Control />
                      <Checkbox.Label>{formatDate(day)}</Checkbox.Label>
                    </Checkbox.Root>
                  ))}
                </SimpleGrid>
                <Fieldset.ErrorText>Select at least one day.</Fieldset.ErrorText>
              </Fieldset.Root>

              <Field.Root>
                <Field.Label>Participation details</Field.Label>
                <Textarea
                  value={participationForm.attendance}
                  onChange={(event) => setParticipationForm((current) => ({ ...current, attendance: event.target.value }))}
                  placeholder="Arrival time, overnight stay, notes, etc."
                  rows={4}
                />
              </Field.Root>

              <Field.Root>
                <Field.Label>Food details</Field.Label>
                <Textarea
                  value={participationForm.foodParticipation}
                  onChange={(event) => setParticipationForm((current) => ({ ...current, foodParticipation: event.target.value }))}
                  placeholder="Food participation, allergies or dietary notes"
                  rows={3}
                />
              </Field.Root>

              <Button colorPalette="umf" onClick={handleSaveParticipation} loading={savingParticipation} disabled={!participationFormValid}>
                {hasParticipation ? "Update participation" : "Save participation"}
              </Button>
            </Stack>
          </Card.Root>

          <Card.Root p={6} borderRadius="2xl" bg="ui.surface" borderColor="ui.border" boxShadow="soft" opacity={canSubmitMovies ? 1 : 0.62}>
            <Stack gap={5}>
              <Box>
                <Flex align="center" gap={3}>
                  <Flex boxSize="44px" borderRadius="xl" bg="ui.accent.bg" align="center" justify="center">
                    <img src={filmIcon} alt="" width="34" height="34" aria-hidden="true" />
                  </Flex>
                  <Box>
                    <Heading size="lg">Movie submission</Heading>
                    <Text color="ui.text.muted" mt={1}>
                      Submit one movie per event after saving participation. You can update your submission any time.
                    </Text>
                  </Box>
                </Flex>
              </Box>

              {canSubmitMovies && hasMovieSubmission && !movieForm.id && (
                <Card.Root p={4} bg="blue.50" borderColor="blue.200">
                  <Text color="blue.900">You already submitted a movie for this event. Saving the form will update it.</Text>
                </Card.Root>
              )}

              {!canSubmitMovies && (
                <Card.Root p={4} bg="orange.50" borderColor="orange.200">
                  <Text color="orange.900">Save participation details before submitting movies.</Text>
                </Card.Root>
              )}

              <Stack gap={4} pointerEvents={canSubmitMovies ? "auto" : "none"}>
                <Field.Root required invalid={canSubmitMovies && !movieFormValid}>
                  <Field.Label>Movie title</Field.Label>
                  <Input
                    value={movieForm.title}
                    onChange={(event) => setMovieForm((current) => ({ ...current, title: event.target.value }))}
                    placeholder="Movie title"
                  />
                  <Field.ErrorText>Movie title is required.</Field.ErrorText>
                </Field.Root>

                <Field.Root>
                  <Field.Label>IMDb ID</Field.Label>
                  <Input
                    value={movieForm.imdbId}
                    onChange={(event) => setMovieForm((current) => ({ ...current, imdbId: event.target.value }))}
                    placeholder="tt0133093"
                  />
                </Field.Root>

                <Field.Root>
                  <Field.Label>Format</Field.Label>
                  <Input
                    value={movieForm.format}
                    onChange={(event) => setMovieForm((current) => ({ ...current, format: event.target.value }))}
                    placeholder="Blu-ray, file, streaming, etc."
                  />
                </Field.Root>

                <Flex gap={3} flexWrap="wrap">
                  <Button colorPalette="umf" onClick={handleSaveMovie} loading={savingMovie} disabled={!canSubmitMovies || !movieFormValid}>
                    {movieForm.id || hasMovieSubmission ? "Update movie" : "Submit movie"}
                  </Button>
                  {movieForm.id && (
                    <Button variant="subtle" onClick={() => setMovieForm(emptyMovieForm)}>
                      Cancel edit
                    </Button>
                  )}
                </Flex>
              </Stack>

              <Stack gap={3}>
                <Heading size="md">Your submitted movies</Heading>
                {status.movieSubmissions.length === 0 ? (
                  <Text color="ui.text.muted">No movie submissions yet.</Text>
                ) : (
                  status.movieSubmissions.map((movie) => (
                    <Card.Root key={movie.id} p={4} bg="ui.bg" borderColor="ui.border">
                      <Flex justify="space-between" align="flex-start" gap={4}>
                        <Box>
                          <Heading size="sm">{movie.title}</Heading>
                          <Text color="ui.text.muted" fontSize="sm" mt={1}>
                            {movie.imdbId ? `IMDb: ${movie.imdbId}` : "No IMDb ID"}
                            {movie.format ? ` · ${movie.format}` : ""}
                          </Text>
                        </Box>
                        <Flex gap={2}>
                          <Button size="xs" variant="subtle" onClick={() => setMovieForm(movieToForm(movie))}>
                            Edit
                          </Button>
                          <Button size="xs" colorPalette="red" variant="subtle" onClick={() => void handleDeleteMovie(movie.id)}>
                            Delete
                          </Button>
                        </Flex>
                      </Flex>
                    </Card.Root>
                  ))
                )}
              </Stack>
            </Stack>
          </Card.Root>
        </SimpleGrid>
      )}
    </Stack>
  );
}
