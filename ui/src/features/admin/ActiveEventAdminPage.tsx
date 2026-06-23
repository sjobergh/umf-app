import {
  Box,
  Button,
  Card,
  Dialog,
  Field,
  Flex,
  Heading,
  Input,
  NativeSelect,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Textarea,
} from "@chakra-ui/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PresentedMovieStatus } from "@umf/shared/events";
import {
  acceptPresentedMovie,
  createEventAttendee,
  createMovieSubmission,
  deleteEventAttendee,
  deleteMovieSubmission,
  endPresentedMovie,
  fetchActiveEvent,
  fetchEventAttendees,
  fetchMovieSubmissions,
  fetchPresentedMovies,
  fetchUsers,
  raffleNextMovie,
  reRaffleLatestMovie,
  startPresentedMovieViewing,
  updateEventAttendee,
  updateMovieSubmission,
  type ActiveEvent,
  type AttendeeFormInput,
  type ManagedAttendee,
  type ManagedPresentedMovie,
  type ManagedSubmission,
  type ManagedUser,
  type SubmissionFormInput,
} from "./activeEventApi";

interface AttendeeFormState {
  userId: string;
  attendance: string;
  participatingDays: string;
  foodParticipation: string;
}

interface SubmissionFormState {
  userId: string;
  title: string;
  imdbId: string;
  format: string;
}

const emptyAttendeeForm: AttendeeFormState = {
  userId: "",
  attendance: "",
  participatingDays: "",
  foodParticipation: "",
};

const emptySubmissionForm: SubmissionFormState = {
  userId: "",
  title: "",
  imdbId: "",
  format: "",
};

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function formatDays(days: string[]): string {
  return days.length > 0 ? days.join(", ") : "—";
}

function userLabel(user?: ManagedUser): string {
  if (!user) return "Unknown user";
  return `${user.realname} (${user.username})`;
}

function splitDays(value: string): string[] {
  return value
    .split(",")
    .map((day) => day.trim())
    .filter(Boolean);
}

function attendeeToForm(attendee: ManagedAttendee): AttendeeFormState {
  return {
    userId: String(attendee.userId),
    attendance: attendee.attendance ?? "",
    participatingDays: attendee.participatingDays.join(", "),
    foodParticipation: attendee.foodParticipation ?? "",
  };
}

function submissionToForm(submission: ManagedSubmission): SubmissionFormState {
  return {
    userId: String(submission.userId),
    title: submission.title,
    imdbId: submission.imdbId ?? "",
    format: submission.format ?? "",
  };
}

function normalizeAttendeeForm(eventId: number, form: AttendeeFormState): AttendeeFormInput | null {
  const userId = Number(form.userId);
  const participatingDays = splitDays(form.participatingDays);

  if (!Number.isInteger(userId) || userId <= 0 || participatingDays.length === 0) return null;

  return {
    eventId,
    userId,
    attendance: form.attendance.trim() || null,
    participatingDays,
    foodParticipation: form.foodParticipation.trim() || null,
  };
}

function normalizeSubmissionForm(form: SubmissionFormState): SubmissionFormInput | null {
  const userId = Number(form.userId);
  const title = form.title.trim();

  if (!Number.isInteger(userId) || userId <= 0 || title.length === 0) return null;

  return {
    userId,
    title,
    imdbId: form.imdbId.trim() || null,
    format: form.format.trim() || null,
  };
}

export function ActiveEventAdminPage() {
  const [activeEvent, setActiveEvent] = useState<ActiveEvent | null>(null);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [attendees, setAttendees] = useState<ManagedAttendee[]>([]);
  const [submissions, setSubmissions] = useState<ManagedSubmission[]>([]);
  const [presentedMovies, setPresentedMovies] = useState<ManagedPresentedMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [raffling, setRaffling] = useState(false);
  const [endingViewing, setEndingViewing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [attendeeOpen, setAttendeeOpen] = useState(false);
  const [submissionOpen, setSubmissionOpen] = useState(false);
  const [editingAttendee, setEditingAttendee] = useState<ManagedAttendee | null>(null);
  const [editingSubmission, setEditingSubmission] = useState<ManagedSubmission | null>(null);
  const [attendeeForm, setAttendeeForm] = useState<AttendeeFormState>(emptyAttendeeForm);
  const [submissionForm, setSubmissionForm] = useState<SubmissionFormState>(emptySubmissionForm);

  const usersById = useMemo(
    () => new Map(users.map((user) => [user.id, user])),
    [users],
  );

  const availableAttendeeUsers = useMemo(() => {
    const editingUserId = editingAttendee?.userId;
    const attendeeUserIds = new Set(attendees.map((attendee) => attendee.userId));
    return users.filter((user) => user.id === editingUserId || !attendeeUserIds.has(user.id));
  }, [attendees, editingAttendee, users]);

  const availableSubmissionUsers = useMemo(() => {
    const editingUserId = editingSubmission?.userId;
    const submissionUserIds = new Set(submissions.map((submission) => submission.userId));
    return users.filter((user) => user.id === editingUserId || !submissionUserIds.has(user.id));
  }, [editingSubmission, submissions, users]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [event, fetchedUsers] = await Promise.all([fetchActiveEvent(), fetchUsers()]);
      setActiveEvent(event);
      setUsers(fetchedUsers);

      if (!event) {
        setAttendees([]);
        setSubmissions([]);
        setPresentedMovies([]);
        return;
      }

      const [fetchedAttendees, fetchedSubmissions, fetchedPresentedMovies] = await Promise.all([
        fetchEventAttendees(event.id),
        fetchMovieSubmissions(event.id),
        fetchPresentedMovies(event.id),
      ]);
      setAttendees(fetchedAttendees);
      setSubmissions(fetchedSubmissions);
      setPresentedMovies(fetchedPresentedMovies);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load active event management data"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openCreateAttendee = () => {
    setEditingAttendee(null);
    setAttendeeForm({ ...emptyAttendeeForm, userId: availableAttendeeUsers[0]?.id.toString() ?? "" });
    setAttendeeOpen(true);
  };

  const openEditAttendee = (attendee: ManagedAttendee) => {
    setEditingAttendee(attendee);
    setAttendeeForm(attendeeToForm(attendee));
    setAttendeeOpen(true);
  };

  const openCreateSubmission = () => {
    setEditingSubmission(null);
    setSubmissionForm({ ...emptySubmissionForm, userId: availableSubmissionUsers[0]?.id.toString() ?? "" });
    setSubmissionOpen(true);
  };

  const openEditSubmission = (submission: ManagedSubmission) => {
    setEditingSubmission(submission);
    setSubmissionForm(submissionToForm(submission));
    setSubmissionOpen(true);
  };

  const saveAttendee = async () => {
    if (!activeEvent) return;
    const payload = normalizeAttendeeForm(activeEvent.id, attendeeForm);
    if (!payload) return;

    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const result = editingAttendee
        ? await updateEventAttendee(editingAttendee.id, payload)
        : await createEventAttendee(payload);

      setAttendees((current) =>
        editingAttendee
          ? current.map((attendee) => (attendee.id === result.data.id ? result.data : attendee))
          : [result.data, ...current],
      );
      setAttendeeOpen(false);
      setNotice(editingAttendee ? "Attendee updated." : "Attendee added.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save attendee"));
    } finally {
      setSubmitting(false);
    }
  };

  const saveSubmission = async () => {
    if (!activeEvent) return;
    const payload = normalizeSubmissionForm(submissionForm);
    if (!payload) return;

    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const result = editingSubmission
        ? await updateMovieSubmission(activeEvent.id, editingSubmission.id, payload)
        : await createMovieSubmission(activeEvent.id, payload);

      setSubmissions((current) =>
        editingSubmission
          ? current.map((submission) => (submission.id === result.data.id ? result.data : submission))
          : [result.data, ...current],
      );
      setSubmissionOpen(false);
      setNotice(editingSubmission ? "Movie submission updated." : "Movie submission added.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save movie submission"));
    } finally {
      setSubmitting(false);
    }
  };

  const removeAttendee = async (attendee: ManagedAttendee) => {
    setError(null);
    setNotice(null);
    try {
      await deleteEventAttendee(attendee.id);
      setAttendees((current) => current.filter((item) => item.id !== attendee.id));
      setNotice("Attendee removed.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to remove attendee"));
    }
  };

  const removeSubmission = async (submission: ManagedSubmission) => {
    if (!activeEvent) return;

    setError(null);
    setNotice(null);
    try {
      await deleteMovieSubmission(activeEvent.id, submission.id);
      setSubmissions((current) => current.filter((item) => item.id !== submission.id));
      setNotice("Movie submission removed.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to remove movie submission"));
    }
  };

  const raffleMovie = async () => {
    if (!activeEvent) return;

    setRaffling(true);
    setError(null);
    setNotice(null);
    try {
      const result = await raffleNextMovie(activeEvent.id);
      setPresentedMovies((current) => [...current, result.data]);
      setNotice(`Next movie raffled: ${result.data.movie.title}`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to raffle next movie"));
    } finally {
      setRaffling(false);
    }
  };

  const reRaffleMovie = async () => {
    if (!activeEvent) return;

    setRaffling(true);
    setError(null);
    setNotice(null);
    try {
      const result = await reRaffleLatestMovie(activeEvent.id);
      setPresentedMovies((current) => [
        ...current.filter((movie) => movie.status === PresentedMovieStatus.ENDED),
        result.data,
      ]);
      setNotice(`Movie re-raffled: ${result.data.movie.title}`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to re-raffle movie"));
    } finally {
      setRaffling(false);
    }
  };

  const updateCurrentMovieStatus = async (
    action: "accept" | "start" | "end",
  ) => {
    if (!activeEvent || !currentMovie) return;

    setEndingViewing(true);
    setError(null);
    setNotice(null);
    try {
      const result =
        action === "accept"
          ? await acceptPresentedMovie(activeEvent.id, currentMovie.id)
          : action === "start"
            ? await startPresentedMovieViewing(activeEvent.id, currentMovie.id)
            : await endPresentedMovie(activeEvent.id, currentMovie.id);

      setPresentedMovies((current) =>
        current.map((movie) => (movie.id === result.data.id ? result.data : movie)),
      );
      if (action === "accept") {
        setUsers(await fetchUsers());
      }
      setNotice(`Movie status updated: ${result.data.status}`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update movie status"));
    } finally {
      setEndingViewing(false);
    }
  };

  const currentMovie = presentedMovies.find((movie) => movie.status !== PresentedMovieStatus.ENDED) ?? null;
  const presentedSubmissionIds = useMemo(
    () => new Set(presentedMovies.map((movie) => movie.movieSubmissionId)),
    [presentedMovies],
  );
  const unpresentedSubmissions = submissions.filter(
    (submission) => !presentedSubmissionIds.has(submission.id),
  );
  const eligibleUnpresentedSubmissionCount = unpresentedSubmissions.filter(
    (submission) => (usersById.get(submission.userId)?.raffleTickets ?? 0) > 0,
  ).length;
  const eligibleRaffleTicketCount = unpresentedSubmissions.reduce(
    (total, submission) => total + Math.max(usersById.get(submission.userId)?.raffleTickets ?? 0, 0),
    0,
  );
  const attendeeFormValid = Boolean(normalizeAttendeeForm(activeEvent?.id ?? 0, attendeeForm));
  const submissionFormValid = Boolean(normalizeSubmissionForm(submissionForm));

  if (loading) return <Text>Loading active event admin…</Text>;

  return (
    <Stack gap={6}>
      <Flex justify="space-between" align="flex-start" flexWrap="wrap" gap={4}>
        <Box>
          <Heading size="lg">Active Event Admin</Heading>
          <Text color="ui.text" mt={1}>
            {activeEvent
              ? `${activeEvent.name} · ${formatDate(activeEvent.startDate)} – ${formatDate(activeEvent.endDate)}`
              : "No active event is configured."}
          </Text>
        </Box>
        <Button variant="subtle" onClick={loadData}>
          Refresh
        </Button>
      </Flex>

      {notice && (
        <Card.Root bg="green.50" borderColor="green.200" p={4}>
          <Text color="green.800">{notice}</Text>
        </Card.Root>
      )}

      {error && (
        <Card.Root bg="red.50" borderColor="red.200" p={4}>
          <Stack gap={3}>
            <Text color="red.800">{error}</Text>
            <Button size="sm" variant="subtle" alignSelf="flex-start" onClick={loadData}>
              Retry
            </Button>
          </Stack>
        </Card.Root>
      )}

      {!activeEvent && !error && (
        <Card.Root p={8} textAlign="center">
          <Heading size="md" mb={2}>No active event</Heading>
          <Text color="ui.text">Activate an event on the Events page before managing attendees or submissions.</Text>
        </Card.Root>
      )}

      {activeEvent && (
        <Stack gap={6}>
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
                  onClick={() => void raffleMovie()}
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
                        onClick={() => void updateCurrentMovieStatus("accept")}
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
                        onClick={() => void updateCurrentMovieStatus("start")}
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
                        onClick={() => void updateCurrentMovieStatus("end")}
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
                        onClick={() => void reRaffleMovie()}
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

          <SimpleGrid columns={{ base: 1, xl: 2 }} gap={6} alignItems="start">
            <ManagementCard
            title="Attendees"
            description={`${attendees.length} active event attendee${attendees.length === 1 ? "" : "s"}`}
            actionLabel="Add attendee"
            onAction={openCreateAttendee}
            actionDisabled={availableAttendeeUsers.length === 0}
          >
            {attendees.length === 0 ? (
              <Text color="ui.text">No attendees yet.</Text>
            ) : (
              <Table.ScrollArea>
                <Table.Root size="sm">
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
                        <Table.Cell fontWeight={600}>{userLabel(usersById.get(attendee.userId))}</Table.Cell>
                        <Table.Cell>{formatDays(attendee.participatingDays)}</Table.Cell>
                        <Table.Cell>{attendee.attendance || "—"}</Table.Cell>
                        <Table.Cell textAlign="end">
                          <Stack direction="row" justify="end" gap={2}>
                            <Button size="xs" variant="subtle" onClick={() => openEditAttendee(attendee)}>Edit</Button>
                            <Button size="xs" variant="subtle" colorPalette="red" onClick={() => void removeAttendee(attendee)}>Remove</Button>
                          </Stack>
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Root>
              </Table.ScrollArea>
            )}
          </ManagementCard>

          <ManagementCard
            title="Movie submissions"
            description={`${submissions.length} submitted movie${submissions.length === 1 ? "" : "s"}`}
            actionLabel="Add submission"
            onAction={openCreateSubmission}
            actionDisabled={availableSubmissionUsers.length === 0}
          >
            {submissions.length === 0 ? (
              <Text color="ui.text">No movie submissions yet.</Text>
            ) : (
              <Table.ScrollArea>
                <Table.Root size="sm">
                  <Table.Header>
                    <Table.Row>
                      <Table.ColumnHeader>User</Table.ColumnHeader>
                      <Table.ColumnHeader>Title</Table.ColumnHeader>
                      <Table.ColumnHeader>Format</Table.ColumnHeader>
                      <Table.ColumnHeader>Raffle tickets</Table.ColumnHeader>
                      <Table.ColumnHeader textAlign="end">Actions</Table.ColumnHeader>
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {submissions.map((submission) => (
                      <Table.Row key={submission.id}>
                        <Table.Cell fontWeight={600}>{userLabel(usersById.get(submission.userId))}</Table.Cell>
                        <Table.Cell>{submission.title}</Table.Cell>
                        <Table.Cell>{submission.format || "—"}</Table.Cell>
                        <Table.Cell>{usersById.get(submission.userId)?.raffleTickets ?? 0}</Table.Cell>
                        <Table.Cell textAlign="end">
                          <Stack direction="row" justify="end" gap={2}>
                            <Button size="xs" variant="subtle" onClick={() => openEditSubmission(submission)}>Edit</Button>
                            <Button size="xs" variant="subtle" colorPalette="red" onClick={() => void removeSubmission(submission)}>Remove</Button>
                          </Stack>
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Root>
              </Table.ScrollArea>
            )}
            </ManagementCard>
          </SimpleGrid>
        </Stack>
      )}

      <AttendeeDialog
        open={attendeeOpen}
        title={editingAttendee ? "Edit attendee" : "Add attendee"}
        form={attendeeForm}
        users={availableAttendeeUsers}
        submitting={submitting}
        isValid={attendeeFormValid}
        onOpenChange={setAttendeeOpen}
        onFormChange={setAttendeeForm}
        onSubmit={saveAttendee}
      />

      <SubmissionDialog
        open={submissionOpen}
        title={editingSubmission ? "Edit movie submission" : "Add movie submission"}
        form={submissionForm}
        users={availableSubmissionUsers}
        submitting={submitting}
        isValid={submissionFormValid}
        onOpenChange={setSubmissionOpen}
        onFormChange={setSubmissionForm}
        onSubmit={saveSubmission}
      />
    </Stack>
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
  children: React.ReactNode;
}) {
  return (
    <Card.Root overflow="hidden">
      <Card.Header>
        <Flex justify="space-between" align="flex-start" gap={4}>
          <Box>
            <Heading size="md">{title}</Heading>
            <Text color="ui.text" mt={1}>{description}</Text>
          </Box>
          <Button size="sm" colorPalette="umf" onClick={onAction} disabled={actionDisabled}>
            {actionLabel}
          </Button>
        </Flex>
      </Card.Header>
      <Card.Body pt={0}>{children}</Card.Body>
    </Card.Root>
  );
}

function UserSelect({
  value,
  users,
  onChange,
}: {
  value: string;
  users: ManagedUser[];
  onChange: (value: string) => void;
}) {
  return (
    <NativeSelect.Root>
      <NativeSelect.Field value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="" disabled>Select user</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>{userLabel(user)}</option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  );
}

function AttendeeDialog({
  open,
  title,
  form,
  users,
  submitting,
  isValid,
  onOpenChange,
  onFormChange,
  onSubmit,
}: {
  open: boolean;
  title: string;
  form: AttendeeFormState;
  users: ManagedUser[];
  submitting: boolean;
  isValid: boolean;
  onOpenChange: (open: boolean) => void;
  onFormChange: (form: AttendeeFormState) => void;
  onSubmit: () => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={({ open: isOpen }) => onOpenChange(isOpen)}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.Header><Dialog.Title>{title}</Dialog.Title></Dialog.Header>
          <Dialog.Body>
            <Stack gap={4}>
              <Field.Root required>
                <Field.Label>User</Field.Label>
                <UserSelect value={form.userId} users={users} onChange={(userId) => onFormChange({ ...form, userId })} />
              </Field.Root>
              <Field.Root required>
                <Field.Label>Participating days</Field.Label>
                <Input
                  value={form.participatingDays}
                  placeholder="2026-07-10, 2026-07-11"
                  onChange={(event) => onFormChange({ ...form, participatingDays: event.target.value })}
                />
                <Field.HelperText>Comma-separated dates or day labels.</Field.HelperText>
              </Field.Root>
              <Field.Root>
                <Field.Label>Attendance notes</Field.Label>
                <Textarea value={form.attendance} onChange={(event) => onFormChange({ ...form, attendance: event.target.value })} />
              </Field.Root>
              <Field.Root>
                <Field.Label>Food participation</Field.Label>
                <Textarea value={form.foodParticipation} onChange={(event) => onFormChange({ ...form, foodParticipation: event.target.value })} />
              </Field.Root>
            </Stack>
          </Dialog.Body>
          <Dialog.Footer>
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>Cancel</Button>
            <Button colorPalette="umf" onClick={onSubmit} loading={submitting} disabled={!isValid}>Save</Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}

function SubmissionDialog({
  open,
  title,
  form,
  users,
  submitting,
  isValid,
  onOpenChange,
  onFormChange,
  onSubmit,
}: {
  open: boolean;
  title: string;
  form: SubmissionFormState;
  users: ManagedUser[];
  submitting: boolean;
  isValid: boolean;
  onOpenChange: (open: boolean) => void;
  onFormChange: (form: SubmissionFormState) => void;
  onSubmit: () => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={({ open: isOpen }) => onOpenChange(isOpen)}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.Header><Dialog.Title>{title}</Dialog.Title></Dialog.Header>
          <Dialog.Body>
            <Stack gap={4}>
              <Field.Root required>
                <Field.Label>User</Field.Label>
                <UserSelect value={form.userId} users={users} onChange={(userId) => onFormChange({ ...form, userId })} />
              </Field.Root>
              <Field.Root required>
                <Field.Label>Title</Field.Label>
                <Input value={form.title} onChange={(event) => onFormChange({ ...form, title: event.target.value })} />
              </Field.Root>
              <Field.Root>
                <Field.Label>IMDb ID</Field.Label>
                <Input value={form.imdbId} placeholder="tt1234567" onChange={(event) => onFormChange({ ...form, imdbId: event.target.value })} />
              </Field.Root>
              <Field.Root>
                <Field.Label>Format</Field.Label>
                <Input value={form.format} placeholder="Blu-ray, file, 35mm…" onChange={(event) => onFormChange({ ...form, format: event.target.value })} />
              </Field.Root>
            </Stack>
          </Dialog.Body>
          <Dialog.Footer>
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>Cancel</Button>
            <Button colorPalette="umf" onClick={onSubmit} loading={submitting} disabled={!isValid}>Save</Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}
