import { Box, Button, Card, Flex, Heading, NativeSelect, Stack, Text } from "@chakra-ui/react";
import type { FoodMenuOutput } from "@umf/shared/events";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  activateFoodMenu,
  createFoodMenu,
  deleteFoodMenu,
  fetchEvents,
  fetchFoodMenus,
  updateFoodMenu,
  type FoodMenuEvent,
} from "./api";
import { FoodMenuDialog } from "./FoodMenuDialog";
import { FoodMenuList } from "./FoodMenuList";
import {
  emptyFoodMenuForm,
  getErrorMessage,
  menuToForm,
  normalizeFoodMenuForm,
  type FoodMenuFormState,
} from "./helpers";
import { useLocalization } from "../localization/LocalizationProvider";

export function AdminFoodMenuPage() {
  const { t } = useLocalization();
  const [events, setEvents] = useState<FoodMenuEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [menus, setMenus] = useState<FoodMenuOutput[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuLoading, setMenuLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittingId, setSubmittingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<FoodMenuOutput | null>(null);
  const [form, setForm] = useState<FoodMenuFormState>(emptyFoodMenuForm);

  const selectedEvent = useMemo(
    () => events.find((event) => String(event.id) === selectedEventId) ?? null,
    [events, selectedEventId],
  );

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchedEvents = await fetchEvents();
      setEvents(fetchedEvents);
      setSelectedEventId((current) => {
        if (current && fetchedEvents.some((event) => String(event.id) === current)) return current;
        return String(fetchedEvents.find((event) => event.active)?.id ?? fetchedEvents[0]?.id ?? "");
      });
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to load events")));
    } finally {
      setLoading(false);
    }
  }, [t]);

  const loadMenus = useCallback(async (eventId: number) => {
    setMenuLoading(true);
    setError(null);
    try {
      setMenus(await fetchFoodMenus(eventId));
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to load food menu")));
    } finally {
      setMenuLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  useEffect(() => {
    const eventId = Number(selectedEventId);
    if (Number.isInteger(eventId) && eventId > 0) {
      void loadMenus(eventId);
    } else {
      setMenus([]);
    }
  }, [loadMenus, selectedEventId]);

  const openCreate = () => {
    setEditingMenu(null);
    setForm(emptyFoodMenuForm);
    setDialogOpen(true);
  };

  const openEdit = (menu: FoodMenuOutput) => {
    setEditingMenu(menu);
    setForm(menuToForm(menu));
    setDialogOpen(true);
  };

  const saveMenu = async () => {
    const eventId = Number(selectedEventId);
    const payload = normalizeFoodMenuForm(form);
    if (!payload || !Number.isInteger(eventId) || eventId <= 0) return;

    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const result = editingMenu
        ? await updateFoodMenu(eventId, editingMenu.id, payload)
        : await createFoodMenu(eventId, payload);

      setMenus((current) =>
        editingMenu
          ? current.map((menu) => (menu.id === result.data.id ? result.data : menu))
          : [...current, result.data],
      );
      setDialogOpen(false);
      setNotice(editingMenu ? t("Food menu updated.") : t("Food menu added."));
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to save food menu")));
    } finally {
      setSubmitting(false);
    }
  };

  const activateMenu = async (menu: FoodMenuOutput) => {
    const eventId = Number(selectedEventId);
    if (!Number.isInteger(eventId) || eventId <= 0) return;

    setSubmittingId(menu.id);
    setError(null);
    setNotice(null);
    try {
      const result = await activateFoodMenu(eventId, menu.id);
      setMenus((current) =>
        current.map((item) => ({ ...item, active: item.id === result.data.id, updatedAt: item.id === result.data.id ? result.data.updatedAt : item.updatedAt })),
      );
      setNotice(t("{{title}} is now the active meal.", { title: result.data.title }));
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to activate food menu")));
    } finally {
      setSubmittingId(null);
    }
  };

  const removeMenu = async (menu: FoodMenuOutput) => {
    const eventId = Number(selectedEventId);
    if (!Number.isInteger(eventId) || eventId <= 0) return;
    if (!window.confirm(t("Delete {{title}}?", { title: menu.title }))) return;

    setSubmittingId(menu.id);
    setError(null);
    setNotice(null);
    try {
      await deleteFoodMenu(eventId, menu.id);
      setMenus((current) => current.filter((item) => item.id !== menu.id));
      setNotice(t("Food menu deleted."));
    } catch (err) {
      setError(getErrorMessage(err, t("Failed to delete food menu")));
    } finally {
      setSubmittingId(null);
    }
  };

  if (loading) return <Text>{t("Loading food menu admin…")}</Text>;

  return (
    <Stack gap={6} minW={0}>
      <Flex justify="space-between" align="flex-start" flexWrap="wrap" gap={4} minW={0}>
        <Box minW={0}>
          <Heading size="lg" overflowWrap="anywhere">{t("Food Menu Admin")}</Heading>
          <Text color="ui.text.muted" mt={1} overflowWrap="anywhere">
            {t("Manage festival food menus by event, day, and meal. Mark the currently served meal as active.")}
          </Text>
        </Box>
        <Button colorPalette="umf" onClick={openCreate} disabled={!selectedEvent} w={{ base: "full", sm: "auto" }}>
          {t("New menu item")}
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
            <Button size="sm" variant="subtle" alignSelf={{ base: "stretch", sm: "flex-start" }} onClick={() => selectedEvent ? loadMenus(selectedEvent.id) : loadEvents()}>
              {t("Retry")}
            </Button>
          </Stack>
        </Card.Root>
      )}

      {events.length === 0 && !error && (
        <Card.Root p={8} textAlign="center">
          <Heading size="md" mb={2}>{t("No events yet")}</Heading>
          <Text color="ui.text.muted">{t("Create an event before adding food menus.")}</Text>
        </Card.Root>
      )}

      {events.length > 0 && (
        <Card.Root p={4}>
          <Stack gap={2} maxW="lg">
            <Text fontWeight={700}>{t("Event")}</Text>
            <NativeSelect.Root>
              <NativeSelect.Field value={selectedEventId} onChange={(event) => setSelectedEventId(event.target.value)} minH="44px">
                {events.map((event) => (
                  <option key={event.id} value={event.id}>{event.name}{event.active ? ` · ${t("active")}` : ""}</option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Stack>
        </Card.Root>
      )}

      {menuLoading ? (
        <Text>{t("Loading menus…")}</Text>
      ) : selectedEvent ? (
        <FoodMenuList
          menus={menus}
          admin
          submittingId={submittingId}
          onEdit={openEdit}
          onActivate={(menu) => void activateMenu(menu)}
          onDelete={(menu) => void removeMenu(menu)}
        />
      ) : null}

      <FoodMenuDialog
        open={dialogOpen}
        title={editingMenu ? t("Edit food menu") : t("Add food menu")}
        form={form}
        submitting={submitting}
        onOpenChange={setDialogOpen}
        onFormChange={setForm}
        onSubmit={() => void saveMenu()}
      />
    </Stack>
  );
}
