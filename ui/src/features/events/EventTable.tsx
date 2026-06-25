import { Button, Card, Stack, Table, Text } from "@chakra-ui/react";
import type { ManagedEvent } from "./api";
import { formatDateTime } from "./eventManagementUtils";

export function EventTable({
  events,
  onEdit,
  onDelete,
}: {
  events: ManagedEvent[];
  onEdit: (event: ManagedEvent) => void;
  onDelete: (event: ManagedEvent) => void;
}) {
  return (
    <Card.Root overflow="hidden" minW={0} maxW="full">
      <Table.ScrollArea w="full" maxW="full" overflowX="auto">
        <Table.Root size={{ base: "sm", md: "md" }} minW="860px">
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
                <Table.Cell fontWeight={600} maxW="220px" overflowWrap="anywhere">{event.name}</Table.Cell>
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
                    <Button size="xs" variant="subtle" onClick={() => onEdit(event)}>
                      Edit
                    </Button>
                    <Button
                      size="xs"
                      variant="subtle"
                      colorPalette="red"
                      onClick={() => onDelete(event)}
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
  );
}
