import { Box, Button, Card, Flex, Stack, Table, Text, useBreakpointValue } from "@chakra-ui/react";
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
  const showTable = useBreakpointValue({ base: false, md: true }) ?? false;

  if (!showTable) {
    return (
      <Stack gap={3} minW={0}>
        {events.map((event) => (
          <Card.Root key={event.id} p={4} minW={0}>
            <Stack gap={3} minW={0}>
              <Flex justify="space-between" align="flex-start" gap={3} minW={0}>
                <Box minW={0}>
                  <Text fontWeight={700} color="ui.text.heading" overflowWrap="anywhere">
                    {event.name}
                  </Text>
                  <Text color={event.description ? "ui.text" : "ui.text.muted"} fontSize="sm" mt={1} overflowWrap="anywhere">
                    {event.description || "—"}
                  </Text>
                </Box>
                <Button
                  as="span"
                  size="xs"
                  variant="subtle"
                  colorPalette={event.active ? "green" : "gray"}
                  borderRadius="full"
                  flexShrink={0}
                >
                  {event.active ? "Active" : "Inactive"}
                </Button>
              </Flex>

              <Stack gap={2} fontSize="sm">
                <InfoRow label="Start" value={formatDateTime(event.startDate)} />
                <InfoRow label="End" value={formatDateTime(event.endDate)} />
              </Stack>

              <Stack direction="row" gap={2} justify="stretch">
                <Button size="sm" variant="subtle" onClick={() => onEdit(event)} flex={1}>
                  Edit
                </Button>
                <Button size="sm" variant="subtle" colorPalette="red" onClick={() => onDelete(event)} flex={1}>
                  Delete
                </Button>
              </Stack>
            </Stack>
          </Card.Root>
        ))}
      </Stack>
    );
  }

  return (
    <Card.Root overflow="hidden" minW={0} maxW="full">
      <Table.ScrollArea w="full" maxW="full" overflowX="auto">
        <Table.Root size="md" minW="860px">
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

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <Flex justify="space-between" align="flex-start" gap={3} minW={0}>
      <Text color="ui.text.muted" fontWeight={700} flexShrink={0}>
        {label}
      </Text>
      <Text color="ui.text" textAlign="end" overflowWrap="anywhere" minW={0}>
        {value}
      </Text>
    </Flex>
  );
}
