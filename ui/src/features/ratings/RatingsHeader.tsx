import { Badge, Box, Flex, Heading, Text } from "@chakra-ui/react";
import { useLocalization } from "../localization/LocalizationProvider";

export function RatingsHeader({
  hasStatus,
  badgeLabel,
}: {
  hasStatus: boolean;
  badgeLabel: string;
}) {
  const { t } = useLocalization();

  return (
    <Flex
      align={{ base: "flex-start", md: "center" }}
      direction={{ base: "column", md: "row" }}
      justify="space-between"
      gap={4}
      minW={0}
    >
      <Box minW={0}>
        <Heading size="2xl" overflowWrap="anywhere">{t("Ratings")}</Heading>
        <Text color="ui.text.muted" mt={2} overflowWrap="anywhere">
          {t("Rate watched movies for the active festival event, or mark movies you did not see.")}
        </Text>
      </Box>

      <Badge colorPalette={hasStatus ? "umf" : "gray"} variant="subtle" px={3} py={1} borderRadius="full" maxW="full" whiteSpace="normal" overflowWrap="anywhere">
        {badgeLabel}
      </Badge>
    </Flex>
  );
}
