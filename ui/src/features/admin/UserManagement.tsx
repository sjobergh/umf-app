import { Box, Button, Card, Flex, Heading, Stack, Text } from "@chakra-ui/react";
import { useCallback, useEffect, useState } from "react";
import {
  createUser,
  deleteUser,
  fetchUsers,
  regenerateSignInToken,
  updateRaffleTickets,
  updateUser,
  type ManagedUser,
} from "./api";
import { CreateUserDialog, DeleteUserDialog, EditUserDialog } from "./UserDialogs";
import { UserTable } from "./UserTable";
import { emptyCreateForm, type CreateFormData, type EditFormData } from "./userManagementTypes";
import { createFirstLoginLink, getErrorMessage } from "./userManagementUtils";
import { useLocalization } from "../localization/LocalizationProvider";

export function UserManagementPage() {
  const { t } = useLocalization();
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
      setError(getErrorMessage(err, t("Failed to load users")));
    } finally {
      setLoading(false);
    }
  }, [t]);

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
      setNotice(t("Created {{username}}. First-login link: {{link}}", { username: createdUser.username, link: createFirstLoginLink(result.data.signInToken) }));
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to create user")));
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
      setNotice(t("Updated {{username}}.", { username: result.data.username }));
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to update user")));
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
      setNotice(t("Deleted {{username}}.", { username: deletingUser.username }));
      setDeletingUser(null);
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to delete user")));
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
        t("Generated new first-login link for {{username}}: {{link}}", { username: result.data.username, link: createFirstLoginLink(result.data.signInToken) })
      );
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to generate new sign-in token")));
    } finally {
      setSubmitting(false);
    }
  };

  const handleTicketOperation = async (user: ManagedUser, operation: "set") => {
    const amount = Number(ticketAmounts[user.id]);

    if (!Number.isInteger(amount) || amount < 0) {
      setError(t("Set amount must be zero or greater."));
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
      setNotice(t("Updated {{username}}'s raffle ticket count to {{count}}.", { username: result.data.username, count: result.data.raffleTickets }));
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to update raffle tickets")));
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
    setNotice(t("Copied first-login link for {{username}}.", { username: user.username }));
  };

  const setTicketAmount = (userId: number, value: string) => {
    setTicketAmounts((current) => ({
      ...current,
      [userId]: value,
    }));
  };

  return (
    <Stack gap={6} minW={0}>
      <Flex justify="space-between" align="flex-start" flexWrap="wrap" gap={4} minW={0}>
        <Box minW={0}>
          <Heading size="lg" overflowWrap="anywhere">{t("User Management")}</Heading>
          <Text color="ui.text.muted" mt={1} overflowWrap="anywhere">
            {t("{{count}} user{{plural}} registered", { count: users.length, plural: users.length === 1 ? "" : "s" })}
          </Text>
        </Box>
        <Button colorPalette="umf" onClick={() => setCreateOpen(true)} w={{ base: "full", sm: "auto" }}>
          {t("New User")}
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
            <Button size="sm" variant="subtle" alignSelf={{ base: "stretch", sm: "flex-start" }} onClick={loadUsers}>
              {t("Retry")}
            </Button>
          </Stack>
        </Card.Root>
      )}

      {loading && <Text>{t("Loading users…")}</Text>}

      {!loading && users.length === 0 && !error && (
        <Card.Root p={8} textAlign="center">
          <Heading size="md" mb={2}>
            {t("No users yet")}
          </Heading>
          <Text color="ui.text.muted" overflowWrap="anywhere">{t("Create your first user to get started.")}</Text>
        </Card.Root>
      )}

      {!loading && users.length > 0 && (
        <UserTable
          users={users}
          ticketAmounts={ticketAmounts}
          submitting={submitting}
          onTicketAmountChange={setTicketAmount}
          onTicketOperation={(user, operation) => void handleTicketOperation(user, operation)}
          onCopyFirstLoginLink={(user) => void copyFirstLoginLink(user)}
          onRegenerateSignInToken={(user) => void handleRegenerateSignInToken(user)}
          onEdit={openEdit}
          onDelete={openDelete}
        />
      )}

      <CreateUserDialog
        open={createOpen}
        form={createForm}
        submitting={submitting}
        onOpenChange={setCreateOpen}
        onFormChange={setCreateForm}
        onSubmit={handleCreate}
      />

      <EditUserDialog
        open={editOpen}
        form={editForm}
        submitting={submitting}
        onOpenChange={setEditOpen}
        onFormChange={setEditForm}
        onSubmit={handleEdit}
      />

      <DeleteUserDialog
        open={deleteOpen}
        user={deletingUser}
        submitting={submitting}
        onOpenChange={setDeleteOpen}
        onDelete={handleDelete}
      />
    </Stack>
  );
}
