import {
  Button,
  Card,
  Flex,
  Input,
  Stack,
  Table,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react";
import type { ManagedUser } from "./api";
import { createFirstLoginLink, roleColor } from "./userManagementUtils";
import { useLocalization } from "../localization/LocalizationProvider";

type TicketOperation = "set";

export function UserTable({
  users,
  ticketAmounts,
  submitting,
  onTicketAmountChange,
  onTicketOperation,
  onCopyFirstLoginLink,
  onRegenerateSignInToken,
  onEdit,
  onDelete,
}: {
  users: ManagedUser[];
  ticketAmounts: Record<number, string>;
  submitting: boolean;
  onTicketAmountChange: (userId: number, value: string) => void;
  onTicketOperation: (user: ManagedUser, operation: TicketOperation) => void;
  onCopyFirstLoginLink: (user: ManagedUser) => void;
  onRegenerateSignInToken: (user: ManagedUser) => void;
  onEdit: (user: ManagedUser) => void;
  onDelete: (user: ManagedUser) => void;
}) {
  const { t } = useLocalization();
  const showTable = useBreakpointValue({ base: false, md: true }) ?? false;

  if (!showTable) {
    return (
      <Stack gap={3} minW={0}>
        {users.map((user) => (
          <Card.Root key={user.id} p={4} minW={0}>
            <Stack gap={4} minW={0}>
              <Stack gap={2} fontSize="sm">
                <InfoRow label={t("Username")} value={user.username} />
                <InfoRow label={t("Real name")} value={user.realname} />
                <RoleRow role={user.role} />
              </Stack>

              <Stack gap={2}>
                <Text fontSize="sm" color="ui.text.muted" fontWeight={700}>
                  {t("Raffle tickets")}: 
                  <Text as="span" color="ui.text.heading">
                    {user.raffleTickets}
                  </Text>
                </Text>
                <Stack direction="row" gap={2} align="center">
                  <Input
                    aria-label={`Raffle ticket amount for ${user.username}`}
                    type="number"
                    min={0}
                    step={1}
                    value={ticketAmounts[user.id] ?? ""}
                    placeholder={t("Amount")}
                    onChange={(event) =>
                      onTicketAmountChange(user.id, event.target.value)
                    }
                    maxW="7rem"
                  />
                  <Button
                    size="sm"
                    variant="subtle"
                    onClick={() => onTicketOperation(user, "set")}
                    loading={submitting}
                  >
                    {t("Set")}
                  </Button>
                </Stack>
              </Stack>

              <Stack gap={2} minW={0}>
                <Text fontSize="sm" color="ui.text.muted" fontWeight={700}>
                  {t("First-login link")}
                </Text>
                {user.signInToken ? (
                  <>
                    <Text fontSize="sm" color="ui.text" overflowWrap="anywhere">
                      {createFirstLoginLink(user.signInToken)}
                    </Text>
                    <Stack direction={{ base: "column", sm: "row" }} gap={2}>
                      <Button
                        size="sm"
                        variant="subtle"
                        onClick={() => onCopyFirstLoginLink(user)}
                        flex={1}
                        w="full"
                      >
                        {t("Copy")}
                      </Button>
                      <Button
                        size="sm"
                        variant="subtle"
                        onClick={() => onRegenerateSignInToken(user)}
                        loading={submitting}
                        flex={1}
                        w="full"
                      >
                        {t("Regenerate")}
                      </Button>
                    </Stack>
                  </>
                ) : (
                  <Button
                    size="sm"
                    variant="subtle"
                    onClick={() => onRegenerateSignInToken(user)}
                    loading={submitting}
                    w="full"
                  >
                    {t("Generate")}
                  </Button>
                )}
              </Stack>

              <Stack
                direction={{ base: "column", sm: "row" }}
                gap={2}
                justify="stretch"
              >
                <Button
                  size="sm"
                  variant="subtle"
                  onClick={() => onEdit(user)}
                  flex={1}
                  w="full"
                >
                  {t("Edit")}
                </Button>
                <Button
                  size="sm"
                  variant="subtle"
                  colorPalette="red"
                  onClick={() => onDelete(user)}
                  flex={1}
                  w="full"
                >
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
              <Table.ColumnHeader>{t("Username")}</Table.ColumnHeader>
              <Table.ColumnHeader>{t("Real name")}</Table.ColumnHeader>
              <Table.ColumnHeader>{t("Role")}</Table.ColumnHeader>
              <Table.ColumnHeader>{t("Raffle tickets")}</Table.ColumnHeader>
              <Table.ColumnHeader>{t("First-login link")}</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="end">{t("Actions")}</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {users.map((user) => (
              <Table.Row key={user.id}>
                <Table.Cell
                  fontWeight={600}
                  maxW="220px"
                  overflowWrap="anywhere"
                >
                  {user.username}
                </Table.Cell>
                <Table.Cell maxW="220px" overflowWrap="anywhere">
                  {user.realname}
                </Table.Cell>
                <Table.Cell>
                  <Button
                    as="span"
                    size="xs"
                    variant="subtle"
                    colorPalette={roleColor(user.role)}
                    borderRadius="full"
                  >
                    {user.role}
                  </Button>
                </Table.Cell>
                <Table.Cell>
                  <Stack gap={2} minW="130px">
                    <Stack direction="row" gap={2} align="center">
                      <Text fontWeight={700}>{user.raffleTickets}</Text>
                      <Input
                        aria-label={`Raffle ticket amount for ${user.username}`}
                        type="number"
                        min={0}
                        step={1}
                        size="xs"
                        value={ticketAmounts[user.id] ?? ""}
                        placeholder={t("Amount")}
                        onChange={(event) =>
                          onTicketAmountChange(user.id, event.target.value)
                        }
                        w="4.75rem"
                      />
                      <Button
                        size="xs"
                        variant="subtle"
                        onClick={() => onTicketOperation(user, "set")}
                        loading={submitting}
                      >
                        {t("Set")}
                      </Button>
                    </Stack>
                  </Stack>
                </Table.Cell>
                <Table.Cell>
                  {user.signInToken ? (
                    <Stack direction="row" align="center" gap={2} maxW="360px">
                      <Text
                        truncate
                        title={createFirstLoginLink(user.signInToken)}
                        minW={0}
                      >
                        {createFirstLoginLink(user.signInToken)}
                      </Text>
                      <Button
                        size="xs"
                        variant="subtle"
                        onClick={() => onCopyFirstLoginLink(user)}
                      >
                        {t("Copy")}
                      </Button>
                      <Button
                        size="xs"
                        variant="subtle"
                        onClick={() => onRegenerateSignInToken(user)}
                        loading={submitting}
                      >
                        {t("Regenerate")}
                      </Button>
                    </Stack>
                  ) : (
                    <Button
                      size="xs"
                      variant="subtle"
                      onClick={() => onRegenerateSignInToken(user)}
                      loading={submitting}
                    >
                      {t("Generate")}
                    </Button>
                  )}
                </Table.Cell>
                <Table.Cell textAlign="end">
                  <Stack direction="row" justify="end" gap={2}>
                    <Button
                      size="xs"
                      variant="subtle"
                      onClick={() => onEdit(user)}
                    >
                      {t("Edit")}
                    </Button>
                    <Button
                      size="xs"
                      variant="subtle"
                      colorPalette="red"
                      onClick={() => onDelete(user)}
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
    <Flex
      direction={{ base: "column", sm: "row" }}
      justify="space-between"
      align={{ base: "stretch", sm: "flex-start" }}
      gap={{ base: 1, sm: 3 }}
      minW={0}
    >
      <Text color="ui.text.muted" fontWeight={700} flexShrink={0}>
        {label}
      </Text>
      <Text
        color="ui.text"
        textAlign={{ base: "start", sm: "end" }}
        overflowWrap="anywhere"
        minW={0}
      >
        {value}
      </Text>
    </Flex>
  );
}

function RoleRow({ role }: { role: ManagedUser["role"] }) {
  const { t } = useLocalization();

  return (
    <Flex
      direction={{ base: "column", sm: "row" }}
      justify="space-between"
      align={{ base: "flex-start", sm: "center" }}
      gap={{ base: 1, sm: 3 }}
      minW={0}
    >
      <Text color="ui.text.muted" fontWeight={700} flexShrink={0}>
        {t("Role")}
      </Text>
      <Button
        as="span"
        size="xs"
        variant="subtle"
        colorPalette={roleColor(role)}
        borderRadius="full"
        flexShrink={0}
      >
        {role}
      </Button>
    </Flex>
  );
}
