import { Badge, Button, Card, Flex, Heading, Stack, Text } from "@chakra-ui/react";
import type { FoodMenuOutput } from "@umf/shared/events";
import { Link as RouterLink } from "react-router";
import { formatMenuDate, mealTypeLabel } from "./helpers";
import { useLocalization } from "../localization/LocalizationProvider";

export function ActiveFoodMenuCard({
  menu,
  compact = false,
  showLink = false,
}: {
  menu: FoodMenuOutput | null;
  compact?: boolean;
  showLink?: boolean;
}) {
  const { t } = useLocalization();

  return (
    <Card.Root
      bg={menu ? "ui.warning.bg" : "ui.surface"}
      borderColor={menu ? "ui.warning.border" : "ui.border"}
      overflow="hidden"
      minW={0}
    >
      <Card.Body p={{ base: 4, md: compact ? 4 : 6 }}>
        <Stack gap={compact ? 3 : 4} minW={0}>
          <Flex justify="space-between" align="flex-start" gap={3} flexWrap="wrap" minW={0}>
            <Stack gap={1} minW={0}>
              <Badge colorPalette="orange" alignSelf="flex-start">{t("Active meal")}</Badge>
              <Heading size={compact ? "sm" : "md"} overflowWrap="anywhere">
                {menu ? t(mealTypeLabel(menu.mealType)) : t("No active meal")}
              </Heading>
            </Stack>
            {showLink && (
              <Button asChild size="sm" variant="subtle" flexShrink={0}>
                <RouterLink to="/food-menu">{t("View full menu")}</RouterLink>
              </Button>
            )}
          </Flex>

          {menu ? (
            <Stack gap={1} minW={0}>
              <Text color="ui.text.muted" fontSize="sm">{formatMenuDate(menu.date)}</Text>
              <Text fontWeight={800} fontSize={compact ? "md" : "xl"} overflowWrap="anywhere">
                {menu.title}
              </Text>
              {menu.description && (
                <Text whiteSpace="pre-wrap" overflowWrap="anywhere" color="ui.text">
                  {menu.description}
                </Text>
              )}
            </Stack>
          ) : (
            <Text color="ui.text.muted">{t("No meal has been marked active yet.")}</Text>
          )}
        </Stack>
      </Card.Body>
    </Card.Root>
  );
}
