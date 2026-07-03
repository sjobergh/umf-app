import { Badge, Button, Card, Flex, Heading, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import type { FoodMenuOutput } from "@umf/shared/events";
import { formatMenuDate, groupFoodMenusByDate, mealTypeLabel } from "./helpers";
import { useLocalization } from "../localization/LocalizationProvider";

export function FoodMenuList({
  menus,
  admin = false,
  submittingId,
  onEdit,
  onActivate,
  onDelete,
}: {
  menus: FoodMenuOutput[];
  admin?: boolean;
  submittingId?: number | null;
  onEdit?: (menu: FoodMenuOutput) => void;
  onActivate?: (menu: FoodMenuOutput) => void;
  onDelete?: (menu: FoodMenuOutput) => void;
}) {
  const { t } = useLocalization();
  const groups = groupFoodMenusByDate(menus);

  if (groups.length === 0) {
    return (
      <Card.Root p={8} textAlign="center">
        <Heading size="md" mb={2}>{t("No menu items yet")}</Heading>
        <Text color="ui.text.muted" overflowWrap="anywhere">{t("Food menus will appear here once they are added.")}</Text>
      </Card.Root>
    );
  }

  return (
    <Stack gap={6} minW={0}>
      {groups.map((group) => (
        <Stack key={group.date} gap={3} minW={0}>
          <Heading size="md" overflowWrap="anywhere">{formatMenuDate(group.date)}</Heading>
          <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} gap={4} alignItems="stretch">
            {group.menus.map((menu) => (
              <Card.Root
                key={menu.id}
                borderColor={menu.active ? "ui.warning.border" : undefined}
                bg={menu.active ? "ui.warning.bg" : undefined}
                minW={0}
              >
                <Card.Body p={4}>
                  <Stack gap={3} h="full" minW={0}>
                    <Flex justify="space-between" align="flex-start" gap={3} minW={0}>
                      <Stack gap={1} minW={0}>
                        <Text fontWeight={800} overflowWrap="anywhere">{t(mealTypeLabel(menu.mealType))}</Text>
                        <Text color="ui.text.muted" fontSize="sm" overflowWrap="anywhere">{menu.title}</Text>
                      </Stack>
                      {menu.active && <Badge colorPalette="orange" flexShrink={0}>{t("Active")}</Badge>}
                    </Flex>

                    {menu.description ? (
                      <Text whiteSpace="pre-wrap" overflowWrap="anywhere" color="ui.text" flex={1}>
                        {menu.description}
                      </Text>
                    ) : (
                      <Text color="ui.text.muted" flex={1}>{t("No details added.")}</Text>
                    )}

                    {admin && (
                      <Stack direction={{ base: "column", sm: "row" }} gap={2} pt={1}>
                        <Button size="sm" variant="subtle" onClick={() => onEdit?.(menu)} flex={1} w="full">
                          {t("Edit")}
                        </Button>
                        <Button
                          size="sm"
                          variant="subtle"
                          colorPalette="orange"
                          onClick={() => onActivate?.(menu)}
                          loading={submittingId === menu.id}
                          disabled={menu.active || submittingId !== null}
                          flex={1}
                          w="full"
                        >
                          {t("Set active")}
                        </Button>
                        <Button size="sm" variant="subtle" colorPalette="red" onClick={() => onDelete?.(menu)} disabled={submittingId !== null} flex={1} w="full">
                          {t("Delete")}
                        </Button>
                      </Stack>
                    )}
                  </Stack>
                </Card.Body>
              </Card.Root>
            ))}
          </SimpleGrid>
        </Stack>
      ))}
    </Stack>
  );
}
