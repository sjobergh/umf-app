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
  NativeSelect,
} from "@chakra-ui/react";
import { useCallback, useEffect, useState } from "react";
import {
  createUser,
  deleteUser,
  fetchUsers,
  regenerateSignInToken,
  Role,
  updateRaffleTickets,
  updateUser,
  type ManagedUser,
} from "./api";

interface CreateFormData {
  username: string;
  realname: string;
  role: Role;
}

interface EditFormData {
  username: string;
  realname: string;
}

const emptyCreateForm: CreateFormData = {
  username: "",
  realname: "",
  role: Role.USER,
};

function roleColor(role: Role): string {
  return role === Role.ADMIN ? "umf" : "gray";
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function createFirstLoginLink(signInToken: string): string {
  return `${window.location.origin}/first-login/${encodeURIComponent(signInToken)}`;
}

export function UserManagementPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<ManagedUser | null>(null);

  const [createForm, setCreateForm] = useState<CreateFormData>(emptyCreateForm);
  const [editForm, setEditForm] = useState<EditFormData>({ username: "", realname: "" });
  const [ticketAmounts, setTicketAmounts] = useState<Record<number, string>>({});

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setUsers(await fetchUsers());
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load users"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleCreate = async () => {
    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const result = await createUser(createForm);
      const createdUser: ManagedUser = {
        id: result.data.id,
        username: result.data.username,
        realname: result.data.realname,
        role: result.data.role,
        raffleTickets: result.data.raffleTickets,
      };

      setUsers((current) => [...current, { ...createdUser, signInToken: result.data.signInToken }]);
      setCreateForm(emptyCreateForm);
      setCreateOpen(false);
      setNotice(`Created ${createdUser.username}. First-login link: ${createFirstLoginLink(result.data.signInToken)}`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to create user"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (!editingUser) return;

    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const result = await updateUser(editingUser.id, editForm);
      setUsers((current) =>
        current.map((user) => (user.id === editingUser.id ? result.data : user))
      );
      setEditingUser(null);
      setEditOpen(false);
      setNotice(`Updated ${result.data.username}.`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update user"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;

    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      await deleteUser(deletingUser.id);
      setUsers((current) => current.filter((user) => user.id !== deletingUser.id));
      setDeleteOpen(false);
      setNotice(`Deleted ${deletingUser.username}.`);
      setDeletingUser(null);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete user"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegenerateSignInToken = async (user: ManagedUser) => {
    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const result = await regenerateSignInToken(user.id);
      setUsers((current) =>
        current.map((currentUser) =>
          currentUser.id === user.id ? result.data : currentUser
        )
      );
      setNotice(
        `Generated new first-login link for ${result.data.username}: ${createFirstLoginLink(result.data.signInToken)}`
      );
    } catch (err) {
      setError(getErrorMessage(err, "Failed to generate new sign-in token"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleTicketOperation = async (
    user: ManagedUser,
    operation: "increase" | "decrease" | "set",
  ) => {
    const amount = Number(ticketAmounts[user.id]);

    if (!Number.isInteger(amount) || (operation === "set" ? amount < 0 : amount <= 0)) {
      setError(operation === "set" ? "Set amount must be zero or greater." : "Increase/decrease amount must be positive.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const result = await updateRaffleTickets(user.id, { operation, amount });
      setUsers((current) =>
        current.map((currentUser) =>
          currentUser.id === user.id ? { ...currentUser, ...result.data } : currentUser
        )
      );
      setNotice(`Updated ${result.data.username}'s raffle ticket count to ${result.data.raffleTickets}.`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update raffle tickets"));
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (user: ManagedUser) => {
    setEditingUser(user);
    setEditForm({ username: user.username, realname: user.realname });
    setEditOpen(true);
  };

  const openDelete = (user: ManagedUser) => {
    setDeletingUser(user);
    setDeleteOpen(true);
  };

  const copyFirstLoginLink = async (user: ManagedUser) => {
    if (!user.signInToken) return;
    const link = createFirstLoginLink(user.signInToken);
    await navigator.clipboard.writeText(link);
    setNotice(`Copied first-login link for ${user.username}.`);
  };

  return (
    <Stack gap={6}>
      <Flex justify="space-between" align="flex-start" flexWrap="wrap" gap={4}>
        <Box>
          <Heading size="lg">User Management</Heading>
          <Text color="ui-text" mt={1}>
            {users.length} user{users.length === 1 ? "" : "s"} registered
          </Text>
        </Box>
        <Button colorPalette="umf" onClick={() => setCreateOpen(true)}>
          New User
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
            <Button size="sm" variant="subtle" alignSelf="flex-start" onClick={loadUsers}>
              Retry
            </Button>
          </Stack>
        </Card.Root>
      )}

      {loading && <Text>Loading users…</Text>}

      {!loading && users.length === 0 && !error && (
        <Card.Root p={8} textAlign="center">
          <Heading size="md" mb={2}>
            No users yet
          </Heading>
          <Text color="ui-text">Create your first user to get started.</Text>
        </Card.Root>
      )}

      {!loading && users.length > 0 && (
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
                            onChange={(event) => {
                              const value = event.target.value;
                              setTicketAmounts((current) => ({
                                ...current,
                                [user.id]: value,
                              }));
                            }}
                          />
                          <Button size="xs" variant="subtle" onClick={() => void handleTicketOperation(user, "set")} loading={submitting}>
                            Set
                          </Button>
                          <Button size="xs" variant="subtle" onClick={() => void handleTicketOperation(user, "increase")} loading={submitting}>
                            Increase
                          </Button>
                          <Button size="xs" variant="subtle" onClick={() => void handleTicketOperation(user, "decrease")} loading={submitting}>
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
                          <Button size="xs" variant="subtle" onClick={() => void copyFirstLoginLink(user)}>
                            Copy
                          </Button>
                          <Button
                            size="xs"
                            variant="subtle"
                            onClick={() => void handleRegenerateSignInToken(user)}
                            loading={submitting}
                          >
                            Regenerate
                          </Button>
                        </Stack>
                      ) : (
                        <Button
                          size="xs"
                          variant="subtle"
                          onClick={() => void handleRegenerateSignInToken(user)}
                          loading={submitting}
                        >
                          Generate
                        </Button>
                      )}
                    </Table.Cell>
                    <Table.Cell textAlign="end">
                      <Stack direction="row" justify="end" gap={2}>
                        <Button size="xs" variant="subtle" onClick={() => openEdit(user)}>
                          Edit
                        </Button>
                        <Button
                          size="xs"
                          variant="subtle"
                          colorPalette="red"
                          onClick={() => openDelete(user)}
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

      <Dialog.Root open={createOpen} onOpenChange={({ open }) => setCreateOpen(open)}>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Create user</Dialog.Title>
            </Dialog.Header>
            <Box>
              <Dialog.Body>
                <Stack gap={4}>
                  <Field.Root required>
                    <Field.Label>Username</Field.Label>
                    <Input
                      value={createForm.username}
                      onChange={(event) => {
                        const username = event.target.value;
                        setCreateForm((form) => ({ ...form, username }));
                      }}
                    />
                  </Field.Root>

                  <Field.Root required>
                    <Field.Label>Real name</Field.Label>
                    <Input
                      value={createForm.realname}
                      onChange={(event) => {
                        const realname = event.target.value;
                        setCreateForm((form) => ({ ...form, realname }));
                      }}
                    />
                  </Field.Root>

                  <Field.Root>
                    <Field.Label>Role</Field.Label>
                    <NativeSelect.Root>
                      <NativeSelect.Field
                        value={createForm.role}
                        onChange={(event) => {
                          const role = event.target.value === Role.ADMIN ? Role.ADMIN : Role.USER;
                          setCreateForm((form) => ({ ...form, role }));
                        }}
                      >
                        <option value={Role.USER}>User</option>
                        <option value={Role.ADMIN}>Admin</option>
                      </NativeSelect.Field>
                      <NativeSelect.Indicator />
                    </NativeSelect.Root>
                    <Field.HelperText>Admins can create, edit and delete users.</Field.HelperText>
                  </Field.Root>
                </Stack>
              </Dialog.Body>
              <Dialog.Footer>
                <Button variant="ghost" onClick={() => setCreateOpen(false)} disabled={submitting}>
                  Cancel
                </Button>
                <Button colorPalette="umf" onClick={handleCreate} loading={submitting}>
                  Create
                </Button>
              </Dialog.Footer>
            </Box>
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>

      <Dialog.Root open={editOpen} onOpenChange={({ open }) => setEditOpen(open)}>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Edit user</Dialog.Title>
            </Dialog.Header>
            <Box>
              <Dialog.Body>
                <Stack gap={4}>
                  <Field.Root required>
                    <Field.Label>Username</Field.Label>
                    <Input
                      value={editForm.username}
                      onChange={(event) => {
                        const username = event.target.value;
                        setEditForm((form) => ({ ...form, username }));
                      }}
                    />
                  </Field.Root>

                  <Field.Root required>
                    <Field.Label>Real name</Field.Label>
                    <Input
                      value={editForm.realname}
                      onChange={(event) => {
                        const realname = event.target.value;
                        setEditForm((form) => ({ ...form, realname }));
                      }}
                    />
                  </Field.Root>
                </Stack>
              </Dialog.Body>
              <Dialog.Footer>
                <Button variant="ghost" onClick={() => setEditOpen(false)} disabled={submitting}>
                  Cancel
                </Button>
                <Button colorPalette="umf" onClick={handleEdit} loading={submitting}>
                  Save
                </Button>
              </Dialog.Footer>
            </Box>
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>

      <Dialog.Root open={deleteOpen} onOpenChange={({ open }) => setDeleteOpen(open)}>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Delete user</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Text>
                Delete <Text as="span" fontWeight={700}>{deletingUser?.username}</Text>? This action cannot be undone.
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
