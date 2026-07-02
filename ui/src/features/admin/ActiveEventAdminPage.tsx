import { PresentedMovieStatus, type LiveRaffleSession } from "@umf/shared/events";
import { Box, Button, Card, Dialog, Flex, Heading, Stack, Text } from "@chakra-ui/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  acceptPresentedMovie,
  createEventAttendee,
  createMovieSubmission,
  deleteEventAttendee,
  deleteMovieSubmission,
  deletePresentedMovie,
  endPresentedMovie,
  fetchActiveEvent,
  fetchEventAttendees,
  fetchMovieSubmissions,
  fetchUsers,
  startPresentedMovieViewing,
  updateActiveEventOngoing,
  updateEventAttendee,
  updateMovieSubmission,
  uploadMovieSubmissionThumbnail,
  type ActiveEvent,
  type ManagedAttendee,
  type ManagedPresentedMovie,
  type ManagedSubmission,
  type ManagedUser,
} from "./activeEventApi";
import {
  connectRaffleStream,
  fetchRaffleState,
  reRaffleLive,
  startLiveRaffle,
} from "../raffle/api";
import { AttendeeDialog, SubmissionDialog } from "./ActiveEventDialogs";
import { ActiveEventManagementCards } from "./ActiveEventManagementCards";
import {
  attendeeToForm,
  emptyAttendeeForm,
  emptySubmissionForm,
  formatDate,
  getErrorMessage,
  normalizeAttendeeForm,
  normalizeSubmissionForm,
  submissionToForm,
  type AttendeeFormState,
  type SubmissionFormState,
} from "./activeEventHelpers";
import { CurrentMovieRaffleCard } from "./CurrentMovieRaffleCard";

export function ActiveEventAdminPage() {
  const [activeEvent, setActiveEvent] = useState<ActiveEvent | null>(null);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [attendees, setAttendees] = useState<ManagedAttendee[]>([]);
  const [submissions, setSubmissions] = useState<ManagedSubmission[]>([]);
  const [presentedMovies, setPresentedMovies] = useState<ManagedPresentedMovie[]>([]);
  const [raffleSession, setRaffleSession] = useState<LiveRaffleSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [raffling, setRaffling] = useState(false);
  const [endingViewing, setEndingViewing] = useState(false);
  const [togglingOngoing, setTogglingOngoing] = useState(false);
  const [uploadingThumbnailId, setUploadingThumbnailId] = useState<number | null>(null);
  const [deletingPresentedMovieId, setDeletingPresentedMovieId] = useState<number | null>(null);
  const [presentedMoviePendingDelete, setPresentedMoviePendingDelete] = useState<ManagedPresentedMovie | null>(null);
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
        setRaffleSession(null);
        return;
      }

      const [fetchedAttendees, fetchedSubmissions, fetchedRaffleState] = await Promise.all([
        fetchEventAttendees(event.id),
        fetchMovieSubmissions(event.id),
        fetchRaffleState(event.id),
      ]);
      setAttendees(fetchedAttendees);
      setSubmissions(fetchedSubmissions);
      setPresentedMovies(fetchedRaffleState.presentedMovies);
      setRaffleSession(fetchedRaffleState.session);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load active event management data"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!activeEvent) return;

    const controller = new AbortController();
    void connectRaffleStream({
      eventId: activeEvent.id,
      signal: controller.signal,
      onEvent: (_event, data) => {
        setRaffleSession(data.session);
        setPresentedMovies(data.presentedMovies);
      },
    }).catch((err) => {
      if (!controller.signal.aborted) {
        setError(getErrorMessage(err, "Live raffle stream disconnected"));
      }
    });

    return () => controller.abort();
  }, [activeEvent]);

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

  const uploadSubmissionThumbnail = async (submission: ManagedSubmission, file: File) => {
    if (!activeEvent) return;

    setUploadingThumbnailId(submission.id);
    setError(null);
    setNotice(null);
    try {
      const result = await uploadMovieSubmissionThumbnail(activeEvent.id, submission.id, file);
      setSubmissions((current) =>
        current.map((item) => (item.id === result.data.id ? result.data : item)),
      );
      setNotice(`Thumbnail uploaded for ${result.data.title}.`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to upload movie thumbnail"));
    } finally {
      setUploadingThumbnailId(null);
    }
  };

  const raffleMovie = async () => {
    if (!activeEvent) return;

    setRaffling(true);
    setError(null);
    setNotice(null);
    try {
      const result = await startLiveRaffle(activeEvent.id);
      setRaffleSession(result.data);
      setPresentedMovies((current) => current.filter((movie) => movie.status === PresentedMovieStatus.ENDED));
      setNotice("Live raffle started. The wheel is spinning for all viewers.");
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
      const result = await reRaffleLive(activeEvent.id);
      setRaffleSession(result.data);
      setPresentedMovies((current) => current.filter((movie) => movie.status === PresentedMovieStatus.ENDED));
      setNotice("Live re-raffle started. The wheel is spinning for all viewers.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to re-raffle movie"));
    } finally {
      setRaffling(false);
    }
  };

  const toggleOngoing = async () => {
    if (!activeEvent) return;

    setTogglingOngoing(true);
    setError(null);
    setNotice(null);
    try {
      const result = await updateActiveEventOngoing(activeEvent.id, !activeEvent.ongoing);
      setActiveEvent(result.data);
      setNotice(result.data.ongoing ? "Event marked ongoing. User edits are closed." : "Event reopened for user edits.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update event ongoing status"));
    } finally {
      setTogglingOngoing(false);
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

  const openDeletePresentedMovie = (movie: ManagedPresentedMovie) => {
    setPresentedMoviePendingDelete(movie);
  };

  const removePresentedMovie = async () => {
    if (!activeEvent || !presentedMoviePendingDelete) return;

    const movie = presentedMoviePendingDelete;
    setDeletingPresentedMovieId(movie.id);
    setError(null);
    setNotice(null);
    try {
      await deletePresentedMovie(activeEvent.id, movie.id);
      setPresentedMovies((current) => current.filter((item) => item.id !== movie.id));
      setRaffleSession((current) => (
        current?.presentedMovieId === movie.id ? { ...current, presentedMovieId: null } : current
      ));
      setPresentedMoviePendingDelete(null);
      setNotice(`Presented movie removed: ${movie.movie.title}`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to remove presented movie"));
    } finally {
      setDeletingPresentedMovieId(null);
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
    <Stack gap={6} minW={0}>
      <Flex justify="space-between" align="flex-start" flexWrap="wrap" gap={4} minW={0}>
        <Box minW={0}>
          <Heading size="lg" overflowWrap="anywhere">Active Event Admin</Heading>
          <Text color="ui.text" mt={1} overflowWrap="anywhere">
            {activeEvent
              ? `${activeEvent.name} · ${formatDate(activeEvent.startDate)} – ${formatDate(activeEvent.endDate)}`
              : "No active event is configured."}
          </Text>
        </Box>
        <Stack direction={{ base: "column", sm: "row" }} gap={2} w={{ base: "full", sm: "auto" }}>
          {activeEvent && (
            <Button
              colorPalette={activeEvent.ongoing ? "orange" : "umf"}
              variant={activeEvent.ongoing ? "solid" : "subtle"}
              onClick={() => void toggleOngoing()}
              loading={togglingOngoing}
              w={{ base: "full", sm: "auto" }}
            >
              {activeEvent.ongoing ? "Mark not ongoing" : "Mark ongoing"}
            </Button>
          )}
          <Button variant="subtle" onClick={loadData} w={{ base: "full", sm: "auto" }}>
            Refresh
          </Button>
        </Stack>
      </Flex>

      {notice && (
        <Card.Root bg="ui.success.bg" borderColor="ui.success.border" p={4}>
          <Text color="ui.success.text" overflowWrap="anywhere">{notice}</Text>
        </Card.Root>
      )}

      {error && (
        <Card.Root bg="ui.error.bg" borderColor="ui.error.border" p={4}>
          <Stack gap={3}>
            <Text color="ui.error.text" overflowWrap="anywhere">{error}</Text>
            <Button size="sm" variant="subtle" alignSelf={{ base: "stretch", sm: "flex-start" }} onClick={loadData}>
              Retry
            </Button>
          </Stack>
        </Card.Root>
      )}

      {!activeEvent && !error && (
        <Card.Root p={8} textAlign="center">
          <Heading size="md" mb={2}>No active event</Heading>
          <Text color="ui.text" overflowWrap="anywhere">Activate an event on the Events page before managing attendees or submissions.</Text>
        </Card.Root>
      )}

      {activeEvent && (
        <Stack gap={6} minW={0}>
          <CurrentMovieRaffleCard
            currentMovie={currentMovie}
            presentedMovies={presentedMovies}
            usersById={usersById}
            raffleSession={raffleSession}
            eligibleUnpresentedSubmissionCount={eligibleUnpresentedSubmissionCount}
            eligibleRaffleTicketCount={eligibleRaffleTicketCount}
            raffling={raffling}
            endingViewing={endingViewing}
            deletingPresentedMovieId={deletingPresentedMovieId}
            onRaffleMovie={() => void raffleMovie()}
            onReRaffleMovie={() => void reRaffleMovie()}
            onUpdateCurrentMovieStatus={(action) => void updateCurrentMovieStatus(action)}
            onDeletePresentedMovie={openDeletePresentedMovie}
          />

          <ActiveEventManagementCards
            attendees={attendees}
            submissions={submissions}
            usersById={usersById}
            availableAttendeeUserCount={availableAttendeeUsers.length}
            availableSubmissionUserCount={availableSubmissionUsers.length}
            onCreateAttendee={openCreateAttendee}
            onEditAttendee={openEditAttendee}
            onRemoveAttendee={(attendee) => void removeAttendee(attendee)}
            onCreateSubmission={openCreateSubmission}
            onEditSubmission={openEditSubmission}
            onRemoveSubmission={(submission) => void removeSubmission(submission)}
            onUploadSubmissionThumbnail={(submission, file) => void uploadSubmissionThumbnail(submission, file)}
            uploadingThumbnailId={uploadingThumbnailId}
          />
        </Stack>
      )}

      <PresentedMovieDeleteDialog
        open={Boolean(presentedMoviePendingDelete)}
        movie={presentedMoviePendingDelete}
        submitting={deletingPresentedMovieId !== null}
        onOpenChange={(open) => {
          if (!open && deletingPresentedMovieId === null) setPresentedMoviePendingDelete(null);
        }}
        onDelete={() => void removePresentedMovie()}
      />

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

function PresentedMovieDeleteDialog({
  open,
  movie,
  submitting,
  onOpenChange,
  onDelete,
}: {
  open: boolean;
  movie: ManagedPresentedMovie | null;
  submitting: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={({ open: isOpen }) => onOpenChange(isOpen)}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content w={{ base: "100vw", sm: "calc(100vw - 32px)" }} maxW="md" maxH={{ base: "100dvh", sm: "calc(100dvh - 32px)" }} display="flex" flexDirection="column" overflow="hidden" borderRadius={{ base: 0, sm: "xl" }} css={{ "& button, & input:not([type=hidden]), & textarea, & select": { minHeight: "44px", minWidth: "44px" } }}>
          <Dialog.Header>
            <Dialog.Title>Delete presented movie</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body overflowY="auto" flex={1} minH={0}>
            <Text overflowWrap="anywhere">
              Delete <Text as="span" fontWeight={700}>{movie?.movie.title}</Text> from presented movies? Related ratings for this presented movie will also be removed. This action cannot be undone.
            </Text>
          </Dialog.Body>
          <Dialog.Footer flexDirection={{ base: "column-reverse", sm: "row" }} alignItems="stretch" flexShrink={0}>
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting} w={{ base: "full", sm: "auto" }}>
              Cancel
            </Button>
            <Button colorPalette="red" onClick={onDelete} loading={submitting} w={{ base: "full", sm: "auto" }}>
              Delete
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}
