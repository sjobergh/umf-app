import { PresentedMovieStatus } from "@umf/shared/events";
import { Box, Button, Card, Flex, Heading, Stack, Table, Text } from "@chakra-ui/react";
import type { ManagedPresentedMovie, ManagedUser } from "./activeEventApi";
import { formatDate, userLabel } from "./activeEventHelpers";

export function CurrentMovieRaffleCard({
  currentMovie,
  presentedMovies,
  usersById,
  eligibleUnpresentedSubmissionCount,
  eligibleRaffleTicketCount,
  raffling,
  endingViewing,
  onRaffleMovie,
  onReRaffleMovie,
  onUpdateCurrentMovieStatus,
}: {
  currentMovie: ManagedPresentedMovie | null;
  presentedMovies: ManagedPresentedMovie[];
  usersById: Map<number, ManagedUser>;
  eligibleUnpresentedSubmissionCount: number;
  eligibleRaffleTicketCount: number;
  raffling: boolean;
  endingViewing: boolean;
  onRaffleMovie: () => void;
  onReRaffleMovie: () => void;
  onUpdateCurrentMovieStatus: (action: "accept" | "start" | "end") => void;
}) {
  return (
    <Card.Root overflow="hidden" borderColor="ui.border" boxShadow="soft">
      <Card.Header>
        <Flex justify="space-between" align="flex-start" gap={4} flexWrap="wrap">
          <Box>
            <Text color="ui.accent" fontWeight={800} textTransform="uppercase" letterSpacing="0.12em" fontSize="xs">
              Viewing raffle
            </Text>
            <Heading size="md" mt={2}>Next movie for viewing</Heading>
            <Text color="ui.text" mt={1}>
              {eligibleUnpresentedSubmissionCount} eligible unpresented movie{eligibleUnpresentedSubmissionCount === 1 ? "" : "s"} with {eligibleRaffleTicketCount} raffle ticket{eligibleRaffleTicketCount === 1 ? "" : "s"} available.
            </Text>
          </Box>
          <Button
            colorPalette="umf"
            onClick={onRaffleMovie}
            loading={raffling}
            disabled={raffling || Boolean(currentMovie) || eligibleUnpresentedSubmissionCount === 0}
          >
            Raffle next movie
          </Button>
        </Flex>
      </Card.Header>
      <Card.Body pt={0}>
        {currentMovie ? (
          <Card.Root bg="ui.accent.bg" borderColor="ui.border" p={5}>
            <Text fontSize="sm" color="ui.text" fontWeight={700}>
              Current movie · #{currentMovie.presentedOrder}
            </Text>
            <Heading size="lg" color="ui.text.heading" mt={2}>{currentMovie.movie.title}</Heading>
            <Text color="ui.text" mt={2}>
              Submitted by {userLabel(usersById.get(currentMovie.movie.userId))}
              {currentMovie.movie.format ? ` · ${currentMovie.movie.format}` : ""}
            </Text>
            <Text color="ui.text" mt={2} fontWeight={700}>
              Status: {currentMovie.status}
            </Text>
            <Stack direction={{ base: "column", sm: "row" }} gap={3} mt={4}>
              {currentMovie.status === PresentedMovieStatus.RAFFLED && (
                <Button
                  size="sm"
                  colorPalette="green"
                  onClick={() => onUpdateCurrentMovieStatus("accept")}
                  loading={endingViewing}
                  disabled={endingViewing || raffling}
                >
                  Accept movie
                </Button>
              )}
              {currentMovie.status === PresentedMovieStatus.ACCEPTED && (
                <Button
                  size="sm"
                  colorPalette="green"
                  onClick={() => onUpdateCurrentMovieStatus("start")}
                  loading={endingViewing}
                  disabled={endingViewing || raffling}
                >
                  Start viewing
                </Button>
              )}
              {currentMovie.status === PresentedMovieStatus.VIEWING && (
                <Button
                  size="sm"
                  colorPalette="green"
                  onClick={() => onUpdateCurrentMovieStatus("end")}
                  loading={endingViewing}
                  disabled={endingViewing || raffling}
                >
                  Mark viewing ended
                </Button>
              )}
              {currentMovie.status === PresentedMovieStatus.RAFFLED && (
                <Button
                  size="sm"
                  variant="subtle"
                  colorPalette="red"
                  onClick={onReRaffleMovie}
                  loading={raffling}
                  disabled={endingViewing || raffling}
                >
                  Re-raffle
                </Button>
              )}
            </Stack>
          </Card.Root>
        ) : (
          <Text color="ui.text">No movie has been raffled yet.</Text>
        )}

        {presentedMovies.length > 0 && (
          <Box mt={6}>
            <Heading size="sm" mb={3}>Presented movies</Heading>
            <Table.ScrollArea>
              <Table.Root size="sm">
                <Table.Header>
                  <Table.Row>
                    <Table.ColumnHeader>#</Table.ColumnHeader>
                    <Table.ColumnHeader>Title</Table.ColumnHeader>
                    <Table.ColumnHeader>Submitted by</Table.ColumnHeader>
                    <Table.ColumnHeader>Status</Table.ColumnHeader>
                    <Table.ColumnHeader>Presented at</Table.ColumnHeader>
                    <Table.ColumnHeader>Ended at</Table.ColumnHeader>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {presentedMovies.map((presentedMovie) => (
                    <Table.Row key={presentedMovie.id}>
                      <Table.Cell>{presentedMovie.presentedOrder}</Table.Cell>
                      <Table.Cell fontWeight={600}>{presentedMovie.movie.title}</Table.Cell>
                      <Table.Cell>{userLabel(usersById.get(presentedMovie.movie.userId))}</Table.Cell>
                      <Table.Cell>{presentedMovie.endedAt ? "Ended" : "Current"}</Table.Cell>
                      <Table.Cell>{formatDate(presentedMovie.presentedAt)}</Table.Cell>
                      <Table.Cell>{presentedMovie.endedAt ? formatDate(presentedMovie.endedAt) : "—"}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
            </Table.ScrollArea>
          </Box>
        )}
      </Card.Body>
    </Card.Root>
  );
}
