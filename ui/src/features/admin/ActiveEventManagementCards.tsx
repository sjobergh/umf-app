import type { ChangeEvent, ReactNode } from "react";
import { useRef } from "react";
import { Box, Button, Card, Flex, Heading, SimpleGrid, Stack, Table, Text, useBreakpointValue } from "@chakra-ui/react";
import type { ManagedAttendee, ManagedSubmission, ManagedUser } from "./activeEventApi";
import { formatDays, formatDurationMinutes, userLabel } from "./activeEventHelpers";

export function ActiveEventManagementCards({
  attendees,
  submissions,
  usersById,
  availableAttendeeUserCount,
  availableSubmissionUserCount,
  onCreateAttendee,
  onEditAttendee,
  onRemoveAttendee,
  onCreateSubmission,
  onEditSubmission,
  onRemoveSubmission,
  onUploadSubmissionThumbnail,
  uploadingThumbnailId,
}: {
  attendees: ManagedAttendee[];
  submissions: ManagedSubmission[];
  usersById: Map<number, ManagedUser>;
  availableAttendeeUserCount: number;
  availableSubmissionUserCount: number;
  onCreateAttendee: () => void;
  onEditAttendee: (attendee: ManagedAttendee) => void;
  onRemoveAttendee: (attendee: ManagedAttendee) => void;
  onCreateSubmission: () => void;
  onEditSubmission: (submission: ManagedSubmission) => void;
  onRemoveSubmission: (submission: ManagedSubmission) => void;
  onUploadSubmissionThumbnail: (submission: ManagedSubmission, file: File) => void;
  uploadingThumbnailId: number | null;
}) {
  const showTable = useBreakpointValue({ base: false, md: true }) ?? false;

  return (
    <SimpleGrid columns={{ base: 1, xl: 2 }} gap={6} alignItems="start" minW={0}>
      <ManagementCard
        title="Attendees"
        description={`${attendees.length} active event attendee${attendees.length === 1 ? "" : "s"}`}
        actionLabel="Add attendee"
        onAction={onCreateAttendee}
        actionDisabled={availableAttendeeUserCount === 0}
      >
        {attendees.length === 0 ? (
          <Text color="ui.text">No attendees yet.</Text>
        ) : (
          <>
            {!showTable && <Stack gap={3} minW={0}>
              {attendees.map((attendee) => (
                <Card.Root key={attendee.id} variant="outline" p={3} minW={0}>
                  <Stack gap={3} minW={0}>
                    <Stack gap={2}>
                      <InfoRow label="User" value={userLabel(usersById.get(attendee.userId))} />
                      <InfoRow label="Days" value={formatDays(attendee.participatingDays)} />
                      <InfoRow label="Attendance" value={attendee.attendance || "—"} />
                    </Stack>
                    <Stack direction={{ base: "column", sm: "row" }} gap={2}>
                      <Button size="sm" variant="subtle" onClick={() => onEditAttendee(attendee)} flex={1} w="full">Edit</Button>
                      <Button size="sm" variant="subtle" colorPalette="red" onClick={() => onRemoveAttendee(attendee)} flex={1} w="full">Remove</Button>
                    </Stack>
                  </Stack>
                </Card.Root>
              ))}
            </Stack>}

            {showTable && <Box>
              <Table.ScrollArea w="full" maxW="full" overflowX="auto">
                <Table.Root size="sm" minW="640px">
                  <Table.Header>
                    <Table.Row>
                      <Table.ColumnHeader>User</Table.ColumnHeader>
                      <Table.ColumnHeader>Days</Table.ColumnHeader>
                      <Table.ColumnHeader>Attendance</Table.ColumnHeader>
                      <Table.ColumnHeader textAlign="end">Actions</Table.ColumnHeader>
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {attendees.map((attendee) => (
                      <Table.Row key={attendee.id}>
                        <Table.Cell fontWeight={600} maxW="220px" overflowWrap="anywhere">{userLabel(usersById.get(attendee.userId))}</Table.Cell>
                        <Table.Cell overflowWrap="anywhere">{formatDays(attendee.participatingDays)}</Table.Cell>
                        <Table.Cell maxW="220px" overflowWrap="anywhere">{attendee.attendance || "—"}</Table.Cell>
                        <Table.Cell textAlign="end">
                          <Stack direction="row" justify="end" gap={2}>
                            <Button size="xs" variant="subtle" onClick={() => onEditAttendee(attendee)}>Edit</Button>
                            <Button size="xs" variant="subtle" colorPalette="red" onClick={() => onRemoveAttendee(attendee)}>Remove</Button>
                          </Stack>
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Root>
              </Table.ScrollArea>
            </Box>}
          </>
        )}
      </ManagementCard>

      <ManagementCard
        title="Movie submissions"
        description={`${submissions.length} submitted movie${submissions.length === 1 ? "" : "s"}`}
        actionLabel="Add submission"
        onAction={onCreateSubmission}
        actionDisabled={availableSubmissionUserCount === 0}
      >
        {submissions.length === 0 ? (
          <Text color="ui.text">No movie submissions yet.</Text>
        ) : (
          <>
            {!showTable && <Stack gap={3} minW={0}>
              {submissions.map((submission) => (
                <Card.Root key={submission.id} variant="outline" p={3} minW={0}>
                  <Stack gap={3} minW={0}>
                    <Stack gap={2}>
                      <InfoRow label="User" value={userLabel(usersById.get(submission.userId))} />
                      <InfoRow label="Title" value={submission.title} />
                      <InfoRow label="Duration" value={formatDurationMinutes(submission.durationMinutes)} />
                      <InfoRow label="Format" value={submission.format || "—"} />
                      <InfoRow label="Thumbnail" value={thumbnailLabel(submission)} />
                      <InfoRow label="Raffle tickets" value={(usersById.get(submission.userId)?.raffleTickets ?? 0).toString()} />
                    </Stack>
                    <Stack direction={{ base: "column", sm: "row" }} gap={2}>
                      <ThumbnailUploadButton
                        submission={submission}
                        loading={uploadingThumbnailId === submission.id}
                        disabled={uploadingThumbnailId !== null}
                        onUpload={onUploadSubmissionThumbnail}
                        size="sm"
                      />
                      <Button size="sm" variant="subtle" onClick={() => onEditSubmission(submission)} flex={1} w="full">Edit</Button>
                      <Button size="sm" variant="subtle" colorPalette="red" onClick={() => onRemoveSubmission(submission)} flex={1} w="full">Remove</Button>
                    </Stack>
                  </Stack>
                </Card.Root>
              ))}
            </Stack>}

            {showTable && <Box>
              <Table.ScrollArea w="full" maxW="full" overflowX="auto">
                <Table.Root size="sm" minW="940px">
                  <Table.Header>
                    <Table.Row>
                      <Table.ColumnHeader>User</Table.ColumnHeader>
                      <Table.ColumnHeader>Title</Table.ColumnHeader>
                      <Table.ColumnHeader>Duration</Table.ColumnHeader>
                      <Table.ColumnHeader>Format</Table.ColumnHeader>
                      <Table.ColumnHeader>Thumbnail</Table.ColumnHeader>
                      <Table.ColumnHeader>Raffle tickets</Table.ColumnHeader>
                      <Table.ColumnHeader textAlign="end">Actions</Table.ColumnHeader>
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {submissions.map((submission) => (
                      <Table.Row key={submission.id}>
                        <Table.Cell fontWeight={600} maxW="220px" overflowWrap="anywhere">{userLabel(usersById.get(submission.userId))}</Table.Cell>
                        <Table.Cell maxW="240px" overflowWrap="anywhere">{submission.title}</Table.Cell>
                        <Table.Cell>{formatDurationMinutes(submission.durationMinutes)}</Table.Cell>
                        <Table.Cell maxW="160px" overflowWrap="anywhere">{submission.format || "—"}</Table.Cell>
                        <Table.Cell maxW="160px" overflowWrap="anywhere">{thumbnailLabel(submission)}</Table.Cell>
                        <Table.Cell>{usersById.get(submission.userId)?.raffleTickets ?? 0}</Table.Cell>
                        <Table.Cell textAlign="end">
                          <Stack direction="row" justify="end" gap={2}>
                            <ThumbnailUploadButton
                              submission={submission}
                              loading={uploadingThumbnailId === submission.id}
                              disabled={uploadingThumbnailId !== null}
                              onUpload={onUploadSubmissionThumbnail}
                              size="xs"
                            />
                            <Button size="xs" variant="subtle" onClick={() => onEditSubmission(submission)}>Edit</Button>
                            <Button size="xs" variant="subtle" colorPalette="red" onClick={() => onRemoveSubmission(submission)}>Remove</Button>
                          </Stack>
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Root>
              </Table.ScrollArea>
            </Box>}
          </>
        )}
      </ManagementCard>
    </SimpleGrid>
  );
}

function ManagementCard({
  title,
  description,
  actionLabel,
  actionDisabled,
  onAction,
  children,
}: {
  title: string;
  description: string;
  actionLabel: string;
  actionDisabled: boolean;
  onAction: () => void;
  children: ReactNode;
}) {
  return (
    <Card.Root overflow="hidden" minW={0} maxW="full">
      <Card.Header px={{ base: 4, md: 6 }}>
        <Flex justify="space-between" align="flex-start" gap={4} direction={{ base: "column", sm: "row" }} minW={0}>
          <Box minW={0}>
            <Heading size="md" overflowWrap="anywhere">{title}</Heading>
            <Text color="ui.text" mt={1} overflowWrap="anywhere">{description}</Text>
          </Box>
          <Button size="sm" colorPalette="umf" onClick={onAction} disabled={actionDisabled} w={{ base: "full", sm: "auto" }}>
            {actionLabel}
          </Button>
        </Flex>
      </Card.Header>
      <Card.Body pt={0} px={{ base: 4, md: 6 }}>{children}</Card.Body>
    </Card.Root>
  );
}

function thumbnailLabel(submission: ManagedSubmission): string {
  if (!submission.thumbnailUrl) return "Not uploaded";

  const size = submission.thumbnailSizeBytes
    ? ` · ${Math.round(submission.thumbnailSizeBytes / 1024)} KB`
    : "";

  return `Uploaded${size}`;
}

function ThumbnailUploadButton({
  submission,
  loading,
  disabled,
  size,
  onUpload,
}: {
  submission: ManagedSubmission;
  loading: boolean;
  disabled: boolean;
  size: "xs" | "sm";
  onUpload: (submission: ManagedSubmission, file: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (file) {
      onUpload(submission, file);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        hidden
        onChange={handleChange}
      />
      <Button
        size={size}
        variant="subtle"
        loading={loading}
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        flex={size === "sm" ? 1 : undefined}
        w={size === "sm" ? "full" : undefined}
      >
        {submission.thumbnailUrl ? "Replace thumbnail" : "Upload thumbnail"}
      </Button>
    </>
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
