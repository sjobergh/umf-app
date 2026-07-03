import type { RateableMovieRatingOutput } from "@umf/shared/events";
import { Box, Button, Card, Flex, Heading, Image, Stack, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { FilmCheckbox } from "../../components/FilmCheckbox";
import { MovieRatingTrack } from "../../components/MovieRatingTrack";
import { fetchMovieThumbnail } from "./api";
import { formatDateTime } from "./ratingsHelpers";
import type { RatingCategory, RatingFormValue } from "./types";
import { useLocalization } from "../localization/LocalizationProvider";

const ratingCategoryOptions: { key: RatingCategory; labelKey: string; ariaLabelPrefixKey: string }[] = [
  { key: "bestMovieRating", labelKey: "Best movie", ariaLabelPrefixKey: "Best movie rating for" },
  { key: "bestAtmosphereRating", labelKey: "Best atmosphere", ariaLabelPrefixKey: "Best atmosphere rating for" },
];

type RateableMovie = RateableMovieRatingOutput["presentedMovie"]["movie"];

function MovieThumbnail({ movie }: { movie: RateableMovie }) {
  const { t } = useLocalization();
  const [thumbnailSrc, setThumbnailSrc] = useState<string | null>(null);
  const [thumbnailFailed, setThumbnailFailed] = useState(false);

  useEffect(() => {
    let isActive = true;
    let objectUrl: string | null = null;

    setThumbnailSrc(null);
    setThumbnailFailed(false);

    if (!movie.thumbnailUrl) {
      return () => {
        isActive = false;
      };
    }

    void fetchMovieThumbnail(movie.eventId, movie.id)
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
  }, [movie.eventId, movie.id, movie.thumbnailUrl]);

  const placeholder = movie.thumbnailUrl && !thumbnailFailed ? t("Loading thumbnail…") : t("No thumbnail");

  return (
    <Box
      w={{ base: "72px", sm: "80px" }}
      h={{ base: "108px", sm: "120px" }}
      flexShrink={0}
      borderRadius="lg"
      overflow="hidden"
      bg="ui.bg"
      borderWidth="1px"
      borderColor="ui.border"
    >
      {thumbnailSrc ? (
        <Image
          src={thumbnailSrc}
          alt={`${movie.title} thumbnail`}
          w="full"
          h="full"
          objectFit="cover"
        />
      ) : (
        <Box display="grid" placeItems="center" w="full" h="full" px={2}>
          <Text color="ui.text.muted" fontSize="xs" textAlign="center" overflowWrap="anywhere">
            {placeholder}
          </Text>
        </Box>
      )}
    </Box>
  );
}

export function MovieRatingsCard({
  loading,
  hasStatus,
  canRate,
  hasMovies,
  movies,
  ratings,
  ratingActionInProgress,
  hasRatingEditInProgress,
  isRatingEditing,
  isRatingSaving,
  isRatingChanged,
  isMovieRefrainedSaving,
  onSetMovieRating,
  onSetMovieRefrained,
  onMarkMovieRefrained,
  onEditRating,
  onSaveRating,
  onDiscardRating,
}: {
  loading: boolean;
  hasStatus: boolean;
  canRate: boolean;
  hasMovies: boolean;
  movies: RateableMovieRatingOutput[];
  ratings: Record<number, RatingFormValue>;
  ratingActionInProgress: boolean;
  hasRatingEditInProgress: boolean;
  isRatingEditing: (presentedMovieId: number, category: RatingCategory) => boolean;
  isRatingSaving: (presentedMovieId: number, category: RatingCategory) => boolean;
  isRatingChanged: (presentedMovieId: number, category: RatingCategory) => boolean;
  isMovieRefrainedSaving: (presentedMovieId: number) => boolean;
  onSetMovieRating: (presentedMovieId: number, category: RatingCategory, rating: number) => void;
  onSetMovieRefrained: (presentedMovieId: number, refrained: boolean) => void;
  onMarkMovieRefrained: (presentedMovieId: number) => void;
  onEditRating: (presentedMovieId: number, category: RatingCategory) => void;
  onSaveRating: (presentedMovieId: number, category: RatingCategory) => void;
  onDiscardRating: (presentedMovieId: number, category: RatingCategory) => void;
}) {
  const { t } = useLocalization();

  return (
    <Card.Root minW={0}>
      <Card.Header px={{ base: 4, md: 5 }} py={{ base: 3, md: 4 }}>
        <Heading size="md" overflowWrap="anywhere">{t("Movie ratings")}</Heading>
        <Text color="ui.text.muted" fontSize="sm" overflowWrap="anywhere">
          {t("Ratings use 0.25 increments from 0 to 5. Movies become available after they have been presented.")}
        </Text>
      </Card.Header>

      <Card.Body px={{ base: 4, md: 5 }} pt={0} pb={{ base: 4, md: 5 }}>
        {loading ? (
          <Text color="ui.text.muted" overflowWrap="anywhere">{t("Loading ratings…")}</Text>
        ) : !hasStatus ? (
          <Text color="ui.text.muted" overflowWrap="anywhere">{t("There is no active festival event right now.")}</Text>
        ) : !canRate ? (
          <Text color="ui.text.muted" overflowWrap="anywhere">{t("Add your active event participation before rating movies.")}</Text>
        ) : !hasMovies ? (
          <Text color="ui.text.muted" overflowWrap="anywhere">{t("No presented movies are ready for ratings yet.")}</Text>
        ) : (
          <Stack gap={3}>
            {movies.map((item) => {
              const movie = item.presentedMovie.movie;
              const presentedMovieId = item.presentedMovie.id;
              const value = ratings[presentedMovieId] ?? {
                bestMovieRating: 0,
                bestAtmosphereRating: 0,
                refrained: false,
              };
              const hasSavedRating = item.rating !== null;
              const savedIsRefrained = item.rating?.refrained ?? false;
              const isUnrefrainedDraft = savedIsRefrained && !value.refrained;
              const isRefrainedSaving = isMovieRefrainedSaving(presentedMovieId);

              return (
                <Card.Root key={presentedMovieId} variant="outline" minW={0}>
                  <Card.Body p={{ base: 3, md: 4 }}>
                    <Stack gap={3} minW={0}>
                      <Flex gap={3} align="flex-start" direction={{ base: "column", sm: "row" }} minW={0}>
                        <MovieThumbnail movie={movie} />
                        <Box minW={0} flex="1">
                          <Heading size="sm" overflowWrap="anywhere">{movie.title}</Heading>
                          <Text color="ui.text.muted" fontSize="xs" overflowWrap="anywhere">
                            {t("Presented #{{order}}", { order: item.presentedMovie.presentedOrder })}
                            {item.presentedMovie.endedAt ? ` · ${t("Ended {{date}}", { date: formatDateTime(item.presentedMovie.endedAt) })}` : null}
                            {item.submitterName ? ` · ${t("Submitted by {{name}}", { name: item.submitterName })}` : null}
                          </Text>
                        </Box>
                      </Flex>

                      <Stack gap={2} minW={0}>
                        {ratingCategoryOptions.map((category) => {
                          const isEditing = isRatingEditing(presentedMovieId, category.key);
                          const isSaving = isRatingSaving(presentedMovieId, category.key);
                          const isChanged = isRatingChanged(presentedMovieId, category.key);
                          const canEditSavedRating = hasSavedRating && !value.refrained && !isUnrefrainedDraft;
                          const showSaveButton = !value.refrained && isChanged;
                          const trackDisabled = ratingActionInProgress || value.refrained || (canEditSavedRating && !isEditing);

                          return (
                            <Flex
                              key={category.key}
                              minW={0}
                              gap={{ base: 1, md: 3 }}
                              direction={{ base: "column", md: "row" }}
                              align={{ base: "stretch", md: "flex-start" }}
                            >
                              <Text
                                fontWeight="semibold"
                                fontSize="sm"
                                lineHeight="short"
                                minW={{ md: "9.5rem" }}
                                pt={{ md: "42px" }}
                                overflowWrap="anywhere"
                              >
                                {t(category.labelKey)}
                              </Text>
                              <Flex
                                maxW="full"
                                minW={0}
                                gap={2}
                                align="flex-start"
                                justify="flex-start"
                                wrap="nowrap"
                              >
                                <Box minW={0} overflowX="hidden">
                                  <MovieRatingTrack
                                    value={value[category.key]}
                                    onChange={(nextValue) => onSetMovieRating(presentedMovieId, category.key, nextValue)}
                                    name={`movie-${presentedMovieId}-${category.key}`}
                                    ariaLabel={`${t(category.ariaLabelPrefixKey)} ${movie.title}`}
                                    disabled={trackDisabled}
                                    className="movie-rating-track--compact"
                                  />
                                </Box>
                                {(showSaveButton || (canEditSavedRating && isEditing)) ? (
                                  <Flex gap={1} align="center" pt="42px" flexShrink={0}>
                                    {showSaveButton && (
                                      <Button
                                        aria-label={`${t("Save rating")}: ${t(category.labelKey).toLowerCase()} ${movie.title}`}
                                        title={t("Save rating")}
                                        size="xs"
                                        colorPalette="green"
                                        loading={isSaving}
                                        disabled={ratingActionInProgress && !isSaving}
                                        onClick={() => onSaveRating(presentedMovieId, category.key)}
                                      >
                                        ✓
                                      </Button>
                                    )}
                                    {canEditSavedRating && isEditing && (
                                      <Button
                                        aria-label={`${t("Discard changes")}: ${t(category.labelKey).toLowerCase()} ${movie.title}`}
                                        title={t("Discard changes")}
                                        size="xs"
                                        colorPalette="red"
                                        variant="outline"
                                        disabled={ratingActionInProgress}
                                        onClick={() => onDiscardRating(presentedMovieId, category.key)}
                                      >
                                        ×
                                      </Button>
                                    )}
                                  </Flex>
                                ) : canEditSavedRating ? (
                                  <Box pt="42px" flexShrink={0}>
                                    <Button
                                      aria-label={`${t("Edit rating")}: ${t(category.labelKey).toLowerCase()} ${movie.title}`}
                                      title={t("Edit rating")}
                                      size="xs"
                                      variant="ghost"
                                      disabled={ratingActionInProgress || hasRatingEditInProgress}
                                      onClick={() => onEditRating(presentedMovieId, category.key)}
                                    >
                                      ✎
                                    </Button>
                                  </Box>
                                ) : null}
                              </Flex>
                            </Flex>
                          );
                        })}
                      </Stack>

                      <Box minW={0} maxW="full">
                        <FilmCheckbox
                          checked={value.refrained}
                          disabled={ratingActionInProgress || hasRatingEditInProgress}
                          onChange={(event) => {
                            if (event.currentTarget.checked) {
                              onMarkMovieRefrained(presentedMovieId);
                            } else {
                              onSetMovieRefrained(presentedMovieId, false);
                            }
                          }}
                          label={isRefrainedSaving ? t("Saving…") : t("I did not see this movie")}
                        />
                      </Box>
                    </Stack>
                  </Card.Body>
                </Card.Root>
              );
            })}
          </Stack>
        )}
      </Card.Body>
    </Card.Root>
  );
}
