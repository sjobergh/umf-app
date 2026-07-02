import { Box, Button, Card, Flex, Heading, Stack, Text } from "@chakra-ui/react";
import type { FoodMenuOutput } from "@umf/shared/events";
import { useCallback, useEffect, useState } from "react";
import { ActiveFoodMenuCard } from "./ActiveFoodMenuCard";
import { fetchActiveEvent, fetchFoodMenus, type FoodMenuEvent } from "./api";
import { FoodMenuList } from "./FoodMenuList";
import { getErrorMessage } from "./helpers";

export function FoodMenuPage() {
  const [event, setEvent] = useState<FoodMenuEvent | null>(null);
  const [menus, setMenus] = useState<FoodMenuOutput[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const activeEvent = await fetchActiveEvent();
      setEvent(activeEvent);

      if (!activeEvent) {
        setMenus([]);
        return;
      }

      setMenus(await fetchFoodMenus(activeEvent.id));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load food menu"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMenu();
  }, [loadMenu]);

  const activeMenu = menus.find((menu) => menu.active) ?? null;

  if (loading) return <Text>Loading food menu…</Text>;

  return (
    <Stack gap={6} minW={0}>
      <Flex justify="space-between" align="flex-start" flexWrap="wrap" gap={4} minW={0}>
        <Box minW={0}>
          <Heading size="lg" overflowWrap="anywhere">Food Menu</Heading>
          <Text color="ui.text.muted" mt={1} overflowWrap="anywhere">
            {event ? `${event.name} festival meals` : "No active event is configured."}
          </Text>
        </Box>
        <Button variant="subtle" onClick={loadMenu} w={{ base: "full", sm: "auto" }}>
          Refresh
        </Button>
      </Flex>

      {error && (
        <Card.Root bg="ui.error.bg" borderColor="ui.error.border" p={4}>
          <Stack gap={3}>
            <Text color="ui.error.text" overflowWrap="anywhere">{error}</Text>
            <Button size="sm" variant="subtle" alignSelf={{ base: "stretch", sm: "flex-start" }} onClick={loadMenu}>
              Retry
            </Button>
          </Stack>
        </Card.Root>
      )}

      {!event && !error && (
        <Card.Root p={8} textAlign="center">
          <Heading size="md" mb={2}>No active event</Heading>
          <Text color="ui.text.muted" overflowWrap="anywhere">Food menu is available once an event is active.</Text>
        </Card.Root>
      )}

      {event && (
        <Stack gap={6} minW={0}>
          <ActiveFoodMenuCard menu={activeMenu} />

          <Stack gap={3} minW={0}>
            <Heading size="md">Full menu</Heading>
            <FoodMenuList menus={menus} />
          </Stack>
        </Stack>
      )}
    </Stack>
  );
}
