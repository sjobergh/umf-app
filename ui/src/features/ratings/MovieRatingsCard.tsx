import type { RateableMovieRatingOutput } from "@umf/shared/events";
import { Box, Button, Card, Heading, Stack, Text } from "@chakra-ui/react";
import { FilmCheckbox } from "../../components/FilmCheckbox";
import { MovieRatingTrack } from "../../components/MovieRatingTrack";
import { formatDateTime } from "./ratingsHelpers";
import type { RatingCategory, RatingFormValue } from "./types";

const ratingCategoryOptions: { key: RatingCategory; label: string; ariaLabelPrefix: string }[] = [
  { key: "bestMovieRating", label: "Best movie", ariaLabelPrefix: "Best movie rating for" },
  { key: "bestAtmosphereRating", label: "Best atmosphere", ariaLabelPrefix: "Best atmosphere rating for" },
];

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
                      <Box minW={0}>
                        <Heading size="md" overflowWrap="anywhere">{movie.title}</Heading>
                        <Text color="ui.text.muted" fontSize="sm" overflowWrap="anywhere">
                          Presented #{item.presentedMovie.presentedOrder}
                          {item.presentedMovie.endedAt ? ` · Ended ${formatDateTime(item.presentedMovie.endedAt)}` : null}
                          {item.submitterName ? ` · Submitted by ${item.submitterName}` : null}
                        </Text>
                      </Box>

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
