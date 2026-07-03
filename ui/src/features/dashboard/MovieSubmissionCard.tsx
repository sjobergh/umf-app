import type { MovieSubmissionOutput } from "@umf/shared/events";
import { Box, Button, Card, Field, Flex, Heading, Input, Stack, Text } from "@chakra-ui/react";
import filmIcon from "../../assets/film_26.png";
import { formatDurationMinutes, movieToForm } from "./dashboardHelpers";
import { emptyMovieForm, type MovieForm } from "./types";
import { useLocalization } from "../localization/LocalizationProvider";

export function MovieSubmissionCard({
  submissions,
  canSubmitMovies,
  hasMovieSubmission,
  movieForm,
  isMovieFormValid,
  savingMovie,
  onMovieFormChange,
  onSaveMovie,
  onDeleteMovie,
  locked,
}: {
  submissions: MovieSubmissionOutput[];
  canSubmitMovies: boolean;
  hasMovieSubmission: boolean;
  movieForm: MovieForm;
  isMovieFormValid: boolean;
  savingMovie: boolean;
  onMovieFormChange: (form: MovieForm) => void;
  onSaveMovie: () => void;
  onDeleteMovie: (submissionId: number) => void;
  locked: boolean;
}) {
  const { t } = useLocalization();

  return (
    <Card.Root p={{ base: 4, md: 6 }} borderRadius="2xl" bg="ui.surface" borderColor="ui.border" boxShadow="soft" opacity={canSubmitMovies ? 1 : 0.62} minW={0}>
      <Stack gap={5} minW={0}>
        <Box>
          <Flex align="flex-start" gap={3} minW={0}>
            <Flex boxSize="44px" borderRadius="xl" bg="ui.accent.bg" align="center" justify="center">
              <img src={filmIcon} alt="" width="34" height="34" aria-hidden="true" />
            </Flex>
            <Box minW={0}>
              <Heading size="lg" overflowWrap="anywhere">{t("Movie submission")}</Heading>
              <Text color="ui.text.muted" mt={1} overflowWrap="anywhere">
                {locked
                  ? t("The event is ongoing, so movie submissions are locked.")
                  : t("Submit one movie per event after saving participation. You can update your submission any time.")}
              </Text>
            </Box>
          </Flex>
        </Box>

        {locked && (
          <Card.Root p={4} bg="ui.warning.bg" borderColor="ui.warning.border">
            <Text color="ui.warning.text" overflowWrap="anywhere">{t("Movie submission editing is closed while the event is ongoing.")}</Text>
          </Card.Root>
        )}

        {!locked && canSubmitMovies && hasMovieSubmission && !movieForm.id && (
          <Card.Root p={4} bg="ui.info.bg" borderColor="ui.info.border">
            <Text color="ui.info.text" overflowWrap="anywhere">{t("You already submitted a movie for this event. Saving the form will update it.")}</Text>
          </Card.Root>
        )}

        {!locked && !canSubmitMovies && (
          <Card.Root p={4} bg="ui.warning.bg" borderColor="ui.warning.border">
            <Text color="ui.warning.text" overflowWrap="anywhere">{t("Save participation details before submitting movies.")}</Text>
          </Card.Root>
        )}

        {!locked && (
        <Stack gap={4} pointerEvents={canSubmitMovies ? "auto" : "none"}>
          <Field.Root required invalid={canSubmitMovies && !isMovieFormValid}>
            <Field.Label>{t("Movie title")}</Field.Label>
            <Input
              value={movieForm.title}
              onChange={(event) => onMovieFormChange({ ...movieForm, title: event.target.value })}
              placeholder={t("Movie title")}
            />
            <Field.ErrorText>{t("Movie title is required.")}</Field.ErrorText>
          </Field.Root>

          <Field.Root>
            <Field.Label>{t("IMDb ID")}</Field.Label>
            <Input
              value={movieForm.imdbId}
              onChange={(event) => onMovieFormChange({ ...movieForm, imdbId: event.target.value })}
              placeholder="tt0133093"
            />
          </Field.Root>

          <Field.Root invalid={movieForm.durationMinutes.trim().length > 0 && (!Number.isInteger(Number(movieForm.durationMinutes)) || Number(movieForm.durationMinutes) <= 0)}>
            <Field.Label>{t("Duration (minutes)")}</Field.Label>
            <Input
              type="number"
              min={1}
              step={1}
              value={movieForm.durationMinutes}
              onChange={(event) => onMovieFormChange({ ...movieForm, durationMinutes: event.target.value })}
              placeholder="136"
            />
            <Field.ErrorText>{t("Duration must be a positive whole number.")}</Field.ErrorText>
          </Field.Root>

          <Field.Root>
            <Field.Label>{t("Format")}</Field.Label>
            <Input
              value={movieForm.format}
              onChange={(event) => onMovieFormChange({ ...movieForm, format: event.target.value })}
              placeholder={t("Blu-ray, file, streaming, etc.")}
            />
          </Field.Root>

          <Flex gap={3} flexWrap="wrap" direction={{ base: "column", sm: "row" }}>
            <Button colorPalette="umf" onClick={onSaveMovie} loading={savingMovie} disabled={!canSubmitMovies || !isMovieFormValid} w={{ base: "full", sm: "auto" }}>
              {movieForm.id || hasMovieSubmission ? t("Update movie") : t("Submit movie")}
            </Button>
            {movieForm.id && (
              <Button variant="subtle" onClick={() => onMovieFormChange(emptyMovieForm)} w={{ base: "full", sm: "auto" }}>
                {t("Cancel edit")}
              </Button>
            )}
          </Flex>
        </Stack>
        )}

        <Stack gap={3}>
          <Heading size="md">{t("Your submitted movies")}</Heading>
          {submissions.length === 0 ? (
            <Text color="ui.text.muted">{t("No movie submissions yet.")}</Text>
          ) : (
            submissions.map((movie) => (
              <Card.Root key={movie.id} p={4} bg="ui.bg" borderColor="ui.border">
                <Flex justify="space-between" align="flex-start" gap={4} direction={{ base: "column", sm: "row" }} minW={0}>
                  <Box minW={0}>
                    <Heading size="sm" overflowWrap="anywhere">{movie.title}</Heading>
                    <Text color="ui.text.muted" fontSize="sm" mt={1} overflowWrap="anywhere">
                      {movie.imdbId ? `IMDb: ${movie.imdbId}` : t("No IMDb ID")}
                      {` · ${formatDurationMinutes(movie.durationMinutes)}`}
                      {movie.format ? ` · ${movie.format}` : ""}
                    </Text>
                  </Box>
                  {!locked && (
                    <Flex gap={2} flexWrap="wrap" w={{ base: "full", sm: "auto" }}>
                      <Button size="xs" variant="subtle" onClick={() => onMovieFormChange(movieToForm(movie))} flex={{ base: 1, sm: "initial" }}>
                        {t("Edit")}
                      </Button>
                      <Button size="xs" colorPalette="red" variant="subtle" onClick={() => onDeleteMovie(movie.id)} flex={{ base: 1, sm: "initial" }}>
                        {t("Delete")}
                      </Button>
                    </Flex>
                  )}
                </Flex>
              </Card.Root>
            ))
          )}
        </Stack>
      </Stack>
    </Card.Root>
  );
}
