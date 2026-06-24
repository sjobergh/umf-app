import { Button, Card, Input, Stack, Table, Text } from "@chakra-ui/react";
import type { ManagedUser } from "./api";
import { createFirstLoginLink, roleColor } from "./userManagementUtils";

type TicketOperation = "increase" | "decrease" | "set";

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
  return (
    <Card.Root overflow="hidden">
      <Table.ScrollArea>
        <Table.Root size={{ base: "sm", md: "md" }}>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Username</Table.ColumnHeader>
              <Table.ColumnHeader>Real name</Table.ColumnHeader>
              <Table.ColumnHeader>Role</Table.ColumnHeader>
              <Table.ColumnHeader>Raffle tickets</Table.ColumnHeader>
              <Table.ColumnHeader>First-login link</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="end">Actions</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {users.map((user) => (
              <Table.Row key={user.id}>
                <Table.Cell fontWeight={600}>{user.username}</Table.Cell>
                <Table.Cell>{user.realname}</Table.Cell>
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
                  <Stack gap={2} minW="220px">
                    <Text fontWeight={700}>{user.raffleTickets}</Text>
                    <Stack direction="row" gap={2} align="center">
                      <Input
                        aria-label={`Raffle ticket amount for ${user.username}`}
                        type="number"
                        min={0}
                        step={1}
                        size="xs"
                        value={ticketAmounts[user.id] ?? ""}
                        placeholder="Amount"
                        onChange={(event) => onTicketAmountChange(user.id, event.target.value)}
                      />
                      <Button size="xs" variant="subtle" onClick={() => onTicketOperation(user, "set")} loading={submitting}>
                        Set
                      </Button>
                      <Button size="xs" variant="subtle" onClick={() => onTicketOperation(user, "increase")} loading={submitting}>
                        Increase
                      </Button>
                      <Button size="xs" variant="subtle" onClick={() => onTicketOperation(user, "decrease")} loading={submitting}>
                        Decrease
                      </Button>
                    </Stack>
                  </Stack>
                </Table.Cell>
                <Table.Cell>
                  {user.signInToken ? (
                    <Stack direction="row" align="center" gap={2} maxW="360px">
                      <Text truncate title={createFirstLoginLink(user.signInToken)}>
                        {createFirstLoginLink(user.signInToken)}
                      </Text>
                      <Button size="xs" variant="subtle" onClick={() => onCopyFirstLoginLink(user)}>
                        Copy
                      </Button>
                      <Button
                        size="xs"
                        variant="subtle"
                        onClick={() => onRegenerateSignInToken(user)}
                        loading={submitting}
                      >
                        Regenerate
                      </Button>
                    </Stack>
                  ) : (
                    <Button
                      size="xs"
                      variant="subtle"
                      onClick={() => onRegenerateSignInToken(user)}
                      loading={submitting}
                    >
                      Generate
                    </Button>
                  )}
                </Table.Cell>
                <Table.Cell textAlign="end">
                  <Stack direction="row" justify="end" gap={2}>
                    <Button size="xs" variant="subtle" onClick={() => onEdit(user)}>
                      Edit
                    </Button>
                    <Button
                      size="xs"
                      variant="subtle"
                      colorPalette="red"
                      onClick={() => onDelete(user)}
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
