import type { RateableMovieRatingOutput } from "@umf/shared/events";
import { Box, Button, Card, Flex, Heading, Image, Stack, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { FilmCheckbox } from "../../components/FilmCheckbox";
import { MovieRatingTrack } from "../../components/MovieRatingTrack";
import { fetchMovieThumbnail } from "./api";
import { formatDateTime } from "./ratingsHelpers";
import type { RatingCategory, RatingFormValue } from "./types";

const ratingCategoryOptions: { key: RatingCategory; label: string; ariaLabelPrefix: string }[] = [
  { key: "bestMovieRating", label: "Best movie", ariaLabelPrefix: "Best movie rating for" },
  { key: "bestAtmosphereRating", label: "Best atmosphere", ariaLabelPrefix: "Best atmosphere rating for" },
];

type RateableMovie = RateableMovieRatingOutput["presentedMovie"]["movie"];

function MovieThumbnail({ movie }: { movie: RateableMovie }) {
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

  const placeholder = movie.thumbnailUrl && !thumbnailFailed ? "Loading thumbnail…" : "No thumbnail";

  return (
    <Box
      w={{ base: "96px", sm: "104px" }}
      h={{ base: "144px", sm: "156px" }}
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
  saving,
  onSetMovieRating,
  onSetMovieRefrained,
  onSave,
}: {
  loading: boolean;
  hasStatus: boolean;
  canRate: boolean;
  hasMovies: boolean;
  movies: RateableMovieRatingOutput[];
  ratings: Record<number, RatingFormValue>;
  saving: boolean;
  onSetMovieRating: (presentedMovieId: number, category: RatingCategory, rating: number) => void;
  onSetMovieRefrained: (presentedMovieId: number, refrained: boolean) => void;
  onSave: () => void;
}) {
  return (
    <Card.Root minW={0}>
      <Card.Header px={{ base: 4, md: 6 }}>
        <Heading size="lg" overflowWrap="anywhere">Movie ratings</Heading>
        <Text color="ui.text.muted" overflowWrap="anywhere">
          Ratings use 0.25 increments from 0 to 5. Movies become available after they have been presented.
        </Text>
      </Card.Header>

      <Card.Body px={{ base: 4, md: 6 }}>
        {loading ? (
          <Text color="ui.text.muted" overflowWrap="anywhere">Loading ratings…</Text>
        ) : !hasStatus ? (
          <Text color="ui.text.muted" overflowWrap="anywhere">There is no active festival event right now.</Text>
        ) : !canRate ? (
          <Text color="ui.text.muted" overflowWrap="anywhere">Add your active event participation before rating movies.</Text>
        ) : !hasMovies ? (
          <Text color="ui.text.muted" overflowWrap="anywhere">No presented movies are ready for ratings yet.</Text>
        ) : (
          <Stack gap={5}>
            {movies.map((item) => {
              const movie = item.presentedMovie.movie;
              const value = ratings[item.presentedMovie.id] ?? {
                bestMovieRating: 0,
                bestAtmosphereRating: 0,
                refrained: false,
              };

              return (
                <Card.Root key={item.presentedMovie.id} variant="outline" minW={0}>
                  <Card.Body p={{ base: 3, sm: 4, md: 6 }}>
                    <Stack gap={4} minW={0}>
                      <Flex gap={4} align="flex-start" direction={{ base: "column", sm: "row" }} minW={0}>
                        <MovieThumbnail movie={movie} />
                        <Box minW={0} flex="1">
                          <Heading size="md" overflowWrap="anywhere">{movie.title}</Heading>
                          <Text color="ui.text.muted" fontSize="sm" overflowWrap="anywhere">
                            Presented #{item.presentedMovie.presentedOrder}
                            {item.presentedMovie.endedAt ? ` · Ended ${formatDateTime(item.presentedMovie.endedAt)}` : null}
                            {item.submitterName ? ` · Submitted by ${item.submitterName}` : null}
                          </Text>
                        </Box>
                      </Flex>

                      <Stack gap={4} minW={0}>
                        {ratingCategoryOptions.map((category) => (
                          <Box key={category.key} minW={0}>
                            <Text fontWeight="semibold" mb={2} overflowWrap="anywhere">
                              {category.label}
                            </Text>
                            <Box
                              w="full"
                              maxW="full"
                              minW={0}
                              overflowX="hidden"
                              display="flex"
                              justifyContent={{ base: "center", sm: "flex-start" }}
                            >
                              <MovieRatingTrack
                                value={value[category.key]}
                                onChange={(nextValue) => onSetMovieRating(item.presentedMovie.id, category.key, nextValue)}
                                name={`movie-${item.presentedMovie.id}-${category.key}`}
                                ariaLabel={`${category.ariaLabelPrefix} ${movie.title}`}
                                disabled={saving || value.refrained}
                              />
                            </Box>
                          </Box>
                        ))}
                      </Stack>

                      <Box minW={0} maxW="full">
                        <FilmCheckbox
                          checked={value.refrained}
                          disabled={saving}
                          onChange={(event) => onSetMovieRefrained(item.presentedMovie.id, event.currentTarget.checked)}
                          label="I did not see this movie"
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

      <Card.Footer justifyContent="flex-end" px={{ base: 4, md: 6 }} flexWrap="wrap">
        <Button
          colorPalette="umf"
          loading={saving}
          disabled={loading || saving || !canRate || !hasMovies}
          onClick={onSave}
          w={{ base: "full", sm: "auto" }}
        >
          Save ratings
        </Button>
      </Card.Footer>
    </Card.Root>
  );
}
