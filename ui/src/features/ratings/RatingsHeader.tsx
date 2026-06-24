import { Badge, Box, Flex, Heading, Text } from "@chakra-ui/react";

export function RatingsHeader({
  hasStatus,
  badgeLabel,
}: {
  hasStatus: boolean;
  badgeLabel: string;
}) {
  return (
    <Flex
      align={{ base: "flex-start", md: "center" }}
      direction={{ base: "column", md: "row" }}
      justify="space-between"
      gap={4}
    >
      <Box>
        <Heading size="2xl">Ratings</Heading>
        <Text color="ui.muted" mt={2}>
          Rate watched movies for the active festival event, or mark movies you did not see.
        </Text>
      </Box>

      <Badge colorPalette={hasStatus ? "umf" : "gray"} variant="subtle" px={3} py={1} borderRadius="full">
        {badgeLabel}
      </Badge>
    </Flex>
  );
}
