import { LiveRaffleStatus, PresentedMovieStatus, type LiveRaffleSession } from "@umf/shared/events";
import { Box, Button, Card, Flex, Heading, Stack, Table, Text, useBreakpointValue } from "@chakra-ui/react";
import type { ManagedPresentedMovie, ManagedUser } from "./activeEventApi";
import { formatDate, formatDurationMinutes, userLabel } from "./activeEventHelpers";
import { RaffleWheel } from "../raffle/RaffleWheel";

export function CurrentMovieRaffleCard({
  currentMovie,
  presentedMovies,
  usersById,
  raffleSession,
  eligibleUnpresentedSubmissionCount,
  eligibleRaffleTicketCount,
  raffling,
  endingViewing,
  deletingPresentedMovieId,
  onRaffleMovie,
  onReRaffleMovie,
  onUpdateCurrentMovieStatus,
  onDeletePresentedMovie,
}: {
  currentMovie: ManagedPresentedMovie | null;
  presentedMovies: ManagedPresentedMovie[];
  usersById: Map<number, ManagedUser>;
  raffleSession: LiveRaffleSession | null;
  eligibleUnpresentedSubmissionCount: number;
  eligibleRaffleTicketCount: number;
  raffling: boolean;
  endingViewing: boolean;
  deletingPresentedMovieId: number | null;
  onRaffleMovie: () => void;
  onReRaffleMovie: () => void;
  onUpdateCurrentMovieStatus: (action: "accept" | "start" | "end") => void;
  onDeletePresentedMovie: (movie: ManagedPresentedMovie) => void;
}) {
  const showTable = useBreakpointValue({ base: false, md: true }) ?? false;
  const raffleSpinning = raffleSession?.status === LiveRaffleStatus.SPINNING;
  const deleteDisabled = raffling || endingViewing || raffleSpinning || deletingPresentedMovieId !== null;

  return (
    <Card.Root overflow="hidden" borderColor="ui.border" boxShadow="soft" minW={0} maxW="full">
      <Card.Header px={{ base: 4, md: 6 }}>
        <Flex justify="space-between" align="flex-start" gap={4} direction={{ base: "column", sm: "row" }} flexWrap="wrap" minW={0}>
          <Box minW={0}>
            <Text color="ui.accent" fontWeight={800} textTransform="uppercase" letterSpacing="0.12em" fontSize="xs">
              Viewing raffle
            </Text>
            <Heading size="md" mt={2} overflowWrap="anywhere">Next movie for viewing</Heading>
            <Text color="ui.text" mt={1} overflowWrap="anywhere">
              {eligibleUnpresentedSubmissionCount} eligible unpresented movie{eligibleUnpresentedSubmissionCount === 1 ? "" : "s"} with {eligibleRaffleTicketCount} raffle ticket{eligibleRaffleTicketCount === 1 ? "" : "s"} available.
            </Text>
          </Box>
          <Button
            colorPalette="umf"
            onClick={onRaffleMovie}
            loading={raffling}
            disabled={raffling || raffleSpinning || Boolean(currentMovie) || eligibleUnpresentedSubmissionCount === 0}
            w={{ base: "full", sm: "auto" }}
          >
            Start live raffle
          </Button>
        </Flex>
      </Card.Header>
      <Card.Body pt={0} px={{ base: 4, md: 6 }}>
        {raffleSession && raffleSession.status === LiveRaffleStatus.SPINNING && (
          <Box mb={6}>
            <RaffleWheel key={raffleSession.id} session={raffleSession} />
          </Box>
        )}

        {currentMovie ? (
          <Card.Root bg="ui.accent.bg" borderColor="ui.border" p={{ base: 4, md: 5 }} minW={0}>
            <Text fontSize="sm" color="ui.text" fontWeight={700}>
              Current movie · #{currentMovie.presentedOrder}
            </Text>
            <Heading size="lg" color="ui.text.heading" mt={2} overflowWrap="anywhere">{currentMovie.movie.title}</Heading>
            <Text color="ui.text" mt={2} overflowWrap="anywhere">
              Submitted by {userLabel(usersById.get(currentMovie.movie.userId))}
              {` · ${formatDurationMinutes(currentMovie.movie.durationMinutes)}`}
              {currentMovie.movie.format ? ` · ${currentMovie.movie.format}` : ""}
            </Text>
            <Text color="ui.text" mt={2} fontWeight={700}>
              Status: {currentMovie.status}
            </Text>
            <Stack direction={{ base: "column", sm: "row" }} gap={3} mt={4} align="stretch">
              {currentMovie.status === PresentedMovieStatus.RAFFLED && (
                <Button
                  size="sm"
                  colorPalette="green"
                  onClick={() => onUpdateCurrentMovieStatus("accept")}
                  loading={endingViewing}
                  disabled={endingViewing || raffling || raffleSpinning}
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
                  disabled={endingViewing || raffling || raffleSpinning}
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
                  disabled={endingViewing || raffling || raffleSpinning}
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
                  disabled={endingViewing || raffling || raffleSpinning}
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
            <Heading size="sm" mb={3} overflowWrap="anywhere">Presented movies</Heading>
            {!showTable && <Stack gap={3} minW={0}>
              {presentedMovies.map((presentedMovie) => (
                <Card.Root key={presentedMovie.id} variant="outline" p={3} minW={0}>
                  <Stack gap={2} minW={0}>
                    <InfoRow label="#" value={presentedMovie.presentedOrder.toString()} />
                    <InfoRow label="Title" value={presentedMovie.movie.title} />
                    <InfoRow label="Submitted by" value={userLabel(usersById.get(presentedMovie.movie.userId))} />
                    <InfoRow label="Status" value={presentedMovie.endedAt ? "Ended" : "Current"} />
                    <InfoRow label="Presented at" value={formatDate(presentedMovie.presentedAt)} />
                    <InfoRow label="Ended at" value={presentedMovie.endedAt ? formatDate(presentedMovie.endedAt) : "—"} />
                    <Button
                      size="sm"
                      variant="subtle"
                      colorPalette="red"
                      onClick={() => onDeletePresentedMovie(presentedMovie)}
                      loading={deletingPresentedMovieId === presentedMovie.id}
                      disabled={deleteDisabled}
                      w="full"
                    >
                      Delete
                    </Button>
                  </Stack>
                </Card.Root>
              ))}
            </Stack>}

            {showTable && <Box>
              <Table.ScrollArea w="full" maxW="full" overflowX="auto">
                <Table.Root size="sm" minW="840px">
                  <Table.Header>
                    <Table.Row>
                      <Table.ColumnHeader>#</Table.ColumnHeader>
                      <Table.ColumnHeader>Title</Table.ColumnHeader>
                      <Table.ColumnHeader>Submitted by</Table.ColumnHeader>
                      <Table.ColumnHeader>Status</Table.ColumnHeader>
                      <Table.ColumnHeader>Presented at</Table.ColumnHeader>
                      <Table.ColumnHeader>Ended at</Table.ColumnHeader>
                      <Table.ColumnHeader>Actions</Table.ColumnHeader>
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {presentedMovies.map((presentedMovie) => (
                      <Table.Row key={presentedMovie.id}>
                        <Table.Cell>{presentedMovie.presentedOrder}</Table.Cell>
                        <Table.Cell fontWeight={600} maxW="240px" overflowWrap="anywhere">{presentedMovie.movie.title}</Table.Cell>
                        <Table.Cell maxW="220px" overflowWrap="anywhere">{userLabel(usersById.get(presentedMovie.movie.userId))}</Table.Cell>
                        <Table.Cell>{presentedMovie.endedAt ? "Ended" : "Current"}</Table.Cell>
                        <Table.Cell>{formatDate(presentedMovie.presentedAt)}</Table.Cell>
                        <Table.Cell>{presentedMovie.endedAt ? formatDate(presentedMovie.endedAt) : "—"}</Table.Cell>
                        <Table.Cell>
                          <Button
                            size="xs"
                            variant="subtle"
                            colorPalette="red"
                            onClick={() => onDeletePresentedMovie(presentedMovie)}
                            loading={deletingPresentedMovieId === presentedMovie.id}
                            disabled={deleteDisabled}
                          >
                            Delete
                          </Button>
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Root>
              </Table.ScrollArea>
            </Box>}
          </Box>
        )}
      </Card.Body>
    </Card.Root>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <Flex direction={{ base: "column", sm: "row" }} justify="space-between" align={{ base: "stretch", sm: "flex-start" }} gap={{ base: 1, sm: 3 }} fontSize="sm" minW={0}>
      <Text color="ui.text.muted" fontWeight={700} flexShrink={0}>
        {label}
      </Text>
      <Text color="ui.text" textAlign={{ base: "start", sm: "end" }} overflowWrap="anywhere" minW={0}>
        {value}
      </Text>
    </Flex>
  );
}
