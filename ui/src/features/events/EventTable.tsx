import { Button, Card, Flex, Stack, Table, Text, useBreakpointValue } from "@chakra-ui/react";
import type { ManagedEvent } from "./api";
import { formatDateTime } from "./eventManagementUtils";
import { useLocalization } from "../localization/LocalizationProvider";

export function EventTable({
  events,
  onEdit,
  onDelete,
}: {
  events: ManagedEvent[];
  onEdit: (event: ManagedEvent) => void;
  onDelete: (event: ManagedEvent) => void;
}) {
  const { t } = useLocalization();
  const showTable = useBreakpointValue({ base: false, md: true }) ?? false;

  if (!showTable) {
    return (
      <Stack gap={3} minW={0}>
        {events.map((event) => (
          <Card.Root key={event.id} p={4} minW={0}>
            <Stack gap={3} minW={0}>
              <Stack gap={2} fontSize="sm">
                <InfoRow label={t("Name")} value={event.name} />
                <InfoRow label={t("Description")} value={event.description || "—"} />
                <InfoRow label={t("Start")} value={formatDateTime(event.startDate)} />
                <InfoRow label={t("End")} value={formatDateTime(event.endDate)} />
                <StatusRow active={event.active} ongoing={event.ongoing} />
              </Stack>

              <Stack direction={{ base: "column", sm: "row" }} gap={2} justify="stretch">
                <Button size="sm" variant="subtle" onClick={() => onEdit(event)} flex={1} w="full">
                  {t("Edit")}
                </Button>
                <Button size="sm" variant="subtle" colorPalette="red" onClick={() => onDelete(event)} flex={1} w="full">
                  {t("Delete")}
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
              <Table.ColumnHeader>{t("Name")}</Table.ColumnHeader>
              <Table.ColumnHeader>{t("Description")}</Table.ColumnHeader>
              <Table.ColumnHeader>{t("Start")}</Table.ColumnHeader>
              <Table.ColumnHeader>{t("End")}</Table.ColumnHeader>
              <Table.ColumnHeader>{t("Status")}</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="end">{t("Actions")}</Table.ColumnHeader>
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
                    colorPalette={event.ongoing ? "orange" : event.active ? "green" : "gray"}
                    borderRadius="full"
                  >
                    {event.ongoing ? t("Ongoing") : event.active ? t("Active") : t("Inactive")}
                  </Button>
                </Table.Cell>
                <Table.Cell textAlign="end">
                  <Stack direction="row" justify="end" gap={2}>
                    <Button size="xs" variant="subtle" onClick={() => onEdit(event)}>
                      {t("Edit")}
                    </Button>
                    <Button
                      size="xs"
                      variant="subtle"
                      colorPalette="red"
                      onClick={() => onDelete(event)}
                    >
                      {t("Delete")}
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
    <Flex direction={{ base: "column", sm: "row" }} justify="space-between" align={{ base: "stretch", sm: "flex-start" }} gap={{ base: 1, sm: 3 }} minW={0}>
      <Text color="ui.text.muted" fontWeight={700} flexShrink={0}>
        {label}
      </Text>
      <Text color="ui.text" textAlign={{ base: "start", sm: "end" }} overflowWrap="anywhere" minW={0}>
        {value}
      </Text>
    </Flex>
  );
}

function StatusRow({ active, ongoing }: { active: boolean; ongoing: boolean }) {
  const { t } = useLocalization();

  return (
    <Flex direction={{ base: "column", sm: "row" }} justify="space-between" align={{ base: "flex-start", sm: "center" }} gap={{ base: 1, sm: 3 }} minW={0}>
      <Text color="ui.text.muted" fontWeight={700} flexShrink={0}>
        {t("Status")}
      </Text>
      <Button
        as="span"
        size="xs"
        variant="subtle"
        colorPalette={ongoing ? "orange" : active ? "green" : "gray"}
        borderRadius="full"
        flexShrink={0}
      >
        {ongoing ? t("Ongoing") : active ? t("Active") : t("Inactive")}
      </Button>
    </Flex>
  );
}
