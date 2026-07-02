import { Box, Button, Card, Flex, Heading, Stack, Text } from "@chakra-ui/react";
import { useCallback, useEffect, useState } from "react";
import {
  createEvent,
  deleteEvent,
  fetchEvents,
  updateEvent,
  type EventFormInput,
  type ManagedEvent,
} from "./api";
import { DeleteEventDialog } from "./DeleteEventDialog";
import { EventDialog } from "./EventDialog";
import { EventTable } from "./EventTable";
import {
  emptyForm,
  getErrorMessage,
  isFormValid,
  normalizeForm,
  toDateTimeInputValue,
} from "./eventManagementUtils";

export function EventManagementPage() {
  const [events, setEvents] = useState<ManagedEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ManagedEvent | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<ManagedEvent | null>(null);

  const [createForm, setCreateForm] = useState<EventFormInput>(emptyForm);
  const [editForm, setEditForm] = useState<EventFormInput>(emptyForm);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setEvents(await fetchEvents());
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load events"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const handleCreate = async () => {
    if (!isFormValid(createForm)) return;

    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const result = await createEvent(normalizeForm(createForm));
      setEvents((current) => [result.data, ...current]);
      setCreateForm(emptyForm);
      setCreateOpen(false);
      setNotice(`Created event "${result.data.name}".`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to create event"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (!editingEvent || !isFormValid(editForm)) return;

    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const result = await updateEvent(editingEvent.id, normalizeForm(editForm));
      setEvents((current) =>
        current.map((event) => (event.id === editingEvent.id ? result.data : event))
      );
      setEditingEvent(null);
      setEditOpen(false);
      setNotice(`Updated event "${result.data.name}".`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update event"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingEvent) return;

    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      await deleteEvent(deletingEvent.id);
      setEvents((current) => current.filter((event) => event.id !== deletingEvent.id));
      setDeleteOpen(false);
      setNotice(`Deleted event "${deletingEvent.name}".`);
      setDeletingEvent(null);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete event"));
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (event: ManagedEvent) => {
    setEditingEvent(event);
    setEditForm({
      name: event.name,
      description: event.description ?? "",
      startDate: toDateTimeInputValue(event.startDate),
      endDate: toDateTimeInputValue(event.endDate),
      active: event.active,
      ongoing: event.ongoing,
    });
    setEditOpen(true);
  };

  const openDelete = (event: ManagedEvent) => {
    setDeletingEvent(event);
    setDeleteOpen(true);
  };

  return (
    <Stack gap={6} minW={0}>
      <Flex justify="space-between" align="flex-start" flexWrap="wrap" gap={4} minW={0}>
        <Box minW={0}>
          <Heading size="lg" overflowWrap="anywhere">Events</Heading>
          <Text color="ui.text.muted" mt={1} overflowWrap="anywhere">
            Manage festival event records. Attendees and movie submissions are handled separately.
          </Text>
        </Box>
        <Button colorPalette="umf" onClick={() => setCreateOpen(true)} w={{ base: "full", sm: "auto" }}>
          New Event
        </Button>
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
            <Button size="sm" variant="subtle" alignSelf={{ base: "stretch", sm: "flex-start" }} onClick={loadEvents}>
              Retry
            </Button>
          </Stack>
        </Card.Root>
      )}

      {loading && <Text>Loading events…</Text>}

      {!loading && events.length === 0 && !error && (
        <Card.Root p={8} textAlign="center">
          <Heading size="md" mb={2}>
            No events yet
          </Heading>
          <Text color="ui.text.muted" overflowWrap="anywhere">Create your first festival event to get started.</Text>
        </Card.Root>
      )}

      {!loading && events.length > 0 && (
        <EventTable events={events} onEdit={openEdit} onDelete={openDelete} />
      )}

      <EventDialog
        title="Create event"
        open={createOpen}
        form={createForm}
        submitting={submitting}
        submitLabel="Create"
        onOpenChange={setCreateOpen}
        onFormChange={setCreateForm}
        onSubmit={handleCreate}
      />

      <EventDialog
        title="Edit event"
        open={editOpen}
        form={editForm}
        submitting={submitting}
        submitLabel="Save"
        onOpenChange={setEditOpen}
        onFormChange={setEditForm}
        onSubmit={handleEdit}
      />

      <DeleteEventDialog
        open={deleteOpen}
        event={deletingEvent}
        submitting={submitting}
        onOpenChange={setDeleteOpen}
        onDelete={handleDelete}
      />
    </Stack>
  );
}
