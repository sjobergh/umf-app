import {
  Box,
  Button,
  Card,
  Dialog,
  Field,
  Flex,
  Heading,
  Input,
  Stack,
  Table,
  Text,
  Textarea,
} from "@chakra-ui/react";
import { useCallback, useEffect, useState } from "react";
import {
  createEvent,
  deleteEvent,
  fetchEvents,
  updateEvent,
  type EventFormInput,
  type ManagedEvent,
} from "./api";

const emptyForm: EventFormInput = {
  name: "",
  description: "",
  startDate: "",
  endDate: "",
  active: false,
};

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function toDateTimeInputValue(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 16);

  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

function formatDateTime(value: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function normalizeForm(form: EventFormInput): EventFormInput {
  return {
    ...form,
    name: form.name.trim(),
    description: form.description?.trim() || null,
  };
}

function isFormValid(form: EventFormInput): boolean {
  return form.name.trim().length > 0 && form.startDate.length > 0 && form.endDate.length > 0;
}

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
    });
    setEditOpen(true);
  };

  const openDelete = (event: ManagedEvent) => {
    setDeletingEvent(event);
    setDeleteOpen(true);
  };

  return (
    <Stack gap={6}>
      <Flex justify="space-between" align="flex-start" flexWrap="wrap" gap={4}>
        <Box>
          <Heading size="lg">Events</Heading>
          <Text color="ui-text" mt={1}>
            Manage festival event records. Attendees and movie submissions are handled separately.
          </Text>
        </Box>
        <Button colorPalette="umf" onClick={() => setCreateOpen(true)}>
          New Event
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
            <Button size="sm" variant="subtle" alignSelf="flex-start" onClick={loadEvents}>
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
          <Text color="ui-text">Create your first festival event to get started.</Text>
        </Card.Root>
      )}

      {!loading && events.length > 0 && (
        <Card.Root overflow="hidden">
          <Table.ScrollArea>
            <Table.Root size={{ base: "sm", md: "md" }}>
              <Table.Header>
                <Table.Row>
                  <Table.ColumnHeader>Name</Table.ColumnHeader>
                  <Table.ColumnHeader>Description</Table.ColumnHeader>
                  <Table.ColumnHeader>Start</Table.ColumnHeader>
                  <Table.ColumnHeader>End</Table.ColumnHeader>
                  <Table.ColumnHeader>Status</Table.ColumnHeader>
                  <Table.ColumnHeader textAlign="end">Actions</Table.ColumnHeader>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {events.map((event) => (
                  <Table.Row key={event.id}>
                    <Table.Cell fontWeight={600}>{event.name}</Table.Cell>
                    <Table.Cell maxW="360px">
                      <Text truncate title={event.description ?? ""} color={event.description ? undefined : "ui.text.muted"}>
                        {event.description || "—"}
                      </Text>
                    </Table.Cell>
                    <Table.Cell>{formatDateTime(event.startDate)}</Table.Cell>
                    <Table.Cell>{formatDateTime(event.endDate)}</Table.Cell>
                    <Table.Cell>
                      <Button
                        as="span"
                        size="xs"
                        variant="subtle"
                        colorPalette={event.active ? "green" : "gray"}
                        borderRadius="full"
                      >
                        {event.active ? "Active" : "Inactive"}
                      </Button>
                    </Table.Cell>
                    <Table.Cell textAlign="end">
                      <Stack direction="row" justify="end" gap={2}>
                        <Button size="xs" variant="subtle" onClick={() => openEdit(event)}>
                          Edit
                        </Button>
                        <Button
                          size="xs"
                          variant="subtle"
                          colorPalette="red"
                          onClick={() => openDelete(event)}
                        >
                          Delete
                        </Button>
                      </Stack>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          </Table.ScrollArea>
        </Card.Root>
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

      <Dialog.Root open={deleteOpen} onOpenChange={({ open }) => setDeleteOpen(open)}>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Delete event</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Text>
                Delete <Text as="span" fontWeight={700}>{deletingEvent?.name}</Text>? This action cannot be undone.
              </Text>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={() => setDeleteOpen(false)} disabled={submitting}>
                Cancel
              </Button>
              <Button colorPalette="red" onClick={handleDelete} loading={submitting}>
                Delete
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>
    </Stack>
  );
}

function EventDialog({
  title,
  open,
  form,
  submitting,
  submitLabel,
  onOpenChange,
  onFormChange,
  onSubmit,
}: {
  title: string;
  open: boolean;
  form: EventFormInput;
  submitting: boolean;
  submitLabel: string;
  onOpenChange: (open: boolean) => void;
  onFormChange: (form: EventFormInput) => void;
  onSubmit: () => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={({ open: isOpen }) => onOpenChange(isOpen)}>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>{title}</Dialog.Title>
          </Dialog.Header>
          <Box>
            <Dialog.Body>
              <Stack gap={4}>
                <Field.Root required>
                  <Field.Label>Name</Field.Label>
                  <Input
                    value={form.name}
                    onChange={(event) => onFormChange({ ...form, name: event.target.value })}
                  />
                </Field.Root>

                <Field.Root>
                  <Field.Label>Description</Field.Label>
                  <Textarea
                    value={form.description ?? ""}
                    onChange={(event) =>
                      onFormChange({ ...form, description: event.target.value })
                    }
                    rows={3}
                  />
                </Field.Root>

                <Field.Root required>
                  <Field.Label>Start date</Field.Label>
                  <Input
                    type="datetime-local"
                    value={form.startDate}
                    onChange={(event) => onFormChange({ ...form, startDate: event.target.value })}
                  />
                </Field.Root>

                <Field.Root required>
                  <Field.Label>End date</Field.Label>
                  <Input
                    type="datetime-local"
                    value={form.endDate}
                    onChange={(event) => onFormChange({ ...form, endDate: event.target.value })}
                  />
                </Field.Root>

                <Field.Root>
                  <label>
                    <Stack direction="row" gap={2} align="center">
                      <input
                        type="checkbox"
                        checked={form.active}
                        onChange={(event) => onFormChange({ ...form, active: event.target.checked })}
                      />
                      <Text>Active event</Text>
                    </Stack>
                  </label>
                  <Field.HelperText>Only one event can be active at a time.</Field.HelperText>
                </Field.Root>
              </Stack>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>
                Cancel
              </Button>
              <Button
                colorPalette="umf"
                onClick={onSubmit}
                loading={submitting}
                disabled={!isFormValid(form)}
              >
                {submitLabel}
              </Button>
            </Dialog.Footer>
          </Box>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}
