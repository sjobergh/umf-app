import type { RateableMovieRatingOutput } from "@umf/shared/events";
import { Box, Button, Card, Heading, Stack, Text } from "@chakra-ui/react";
import { FilmCheckbox } from "../../components/FilmCheckbox";
import { MovieRatingTrack } from "../../components/MovieRatingTrack";
import { formatDateTime } from "./ratingsHelpers";
import type { RatingFormValue } from "./types";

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
  onSetMovieRating: (presentedMovieId: number, rating: number) => void;
  onSetMovieRefrained: (presentedMovieId: number, refrained: boolean) => void;
  onSave: () => void;
}) {
  return (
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
        ) : !hasStatus ? (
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
                        onChange={(nextValue) => onSetMovieRating(item.presentedMovie.id, nextValue)}
                        name={`movie-${item.presentedMovie.id}-rating`}
                        ariaLabel={`Rating for ${movie.title}`}
                        disabled={saving || value.refrained}
                      />

                      <FilmCheckbox
                        checked={value.refrained}
                        disabled={saving}
                        onChange={(event) => onSetMovieRefrained(item.presentedMovie.id, event.currentTarget.checked)}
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
          onClick={onSave}
        >
          Save ratings
        </Button>
      </Card.Footer>
    </Card.Root>
  );
}
