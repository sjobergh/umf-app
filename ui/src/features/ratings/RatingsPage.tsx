import { Badge, Box, Button, Card, Flex, Heading, Stack, Text } from "@chakra-ui/react";
import { useState } from "react";
import { MovieRatingTrack } from "../../components/MovieRatingTrack";
import { FilmCheckbox } from "../../components/FilmCheckbox";

const placeholderMovies = [
  { id: 1, title: "Movie submission", submittedBy: "Festival guest" },
  { id: 2, title: "Another movie", submittedBy: "Festival guest" },
];

export function RatingsPage() {
  const [ratings, setRatings] = useState<Record<number, number>>({});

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
            Rate watched movies for the active festival event.
          </Text>
        </Box>

        <Badge colorPalette="purple" variant="subtle" px={3} py={1} borderRadius="full">
          Boilerplate
        </Badge>
      </Flex>

      <Card.Root>
        <Card.Header>
          <Heading size="lg">Movie ratings</Heading>
          <Text color="ui.muted">
            Replace this placeholder list with active event movie submissions when the ratings API is available.
          </Text>
        </Card.Header>

        <Card.Body>
          <Stack gap={5}>
            {placeholderMovies.map((movie) => (
              <Card.Root key={movie.id} variant="outline">
                <Card.Body>
                  <Stack gap={4}>
                    <Box>
                      <Heading size="md">{movie.title}</Heading>
                      <Text color="ui.muted" fontSize="sm">
                        Submitted by {movie.submittedBy}
                      </Text>
                    </Box>

                    <FilmCheckbox />

                    <MovieRatingTrack
                      value={ratings[movie.id] ?? 0}
                      onChange={(value) => setRatings((current) => ({ ...current, [movie.id]: value }))}
                      name={`movie-${movie.id}-rating`}
                      ariaLabel={`Rating for ${movie.title}`}
                    />
                  </Stack>
                </Card.Body>
              </Card.Root>
            ))}
          </Stack>
        </Card.Body>

        <Card.Footer justifyContent="flex-end">
          <Button colorPalette="purple" disabled>
            Save ratings
          </Button>
        </Card.Footer>
      </Card.Root>
    </Stack>
  );
}
