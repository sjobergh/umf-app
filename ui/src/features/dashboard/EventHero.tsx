import type { ActiveEventParticipationStatus } from "@umf/shared/events";
import { Box, Card, Flex, Heading, Image, Text } from "@chakra-ui/react";
import roundIcon from "../../assets/round_26.png";
import { formatDate } from "./dashboardHelpers";
import { useLocalization } from "../localization/LocalizationProvider";

export function EventHero({
  status,
  raffleTickets,
}: {
  status: ActiveEventParticipationStatus | null;
  raffleTickets: number;
}) {
  const { t } = useLocalization();

  return (
    <Card.Root borderRadius="2xl" bg="ui.surface" borderColor="ui.border" boxShadow="soft">
      <Flex direction={{ base: "column", md: "row" }} justify="space-between" gap={6} p={{ base: 4, sm: 6, md: 8 }} minW={0}>
        <Box maxW="680px" minW={0}>
          <Text color="ui.accent" fontWeight={800} textTransform="uppercase" letterSpacing="0.12em" fontSize="xs">
            {t("Ulvila Movie Festival")}
          </Text>
          <Heading size={{ base: "xl", sm: "2xl", md: "3xl" }} color="ui.text.heading" mt={3} letterSpacing="-0.04em" overflowWrap="anywhere">
            {status ? status.event.name : t("No active event")}
          </Heading>
          <Text color="ui.text" fontSize={{ base: "md", md: "lg" }} mt={4} maxW="58ch" overflowWrap="anywhere">
            {status
              ? `${formatDate(status.event.startDate)} – ${formatDate(status.event.endDate)}`
              : t("An administrator needs to create and activate an event before participation opens.")}
          </Text>
          <Text color="ui.text.heading" fontWeight={700} mt={3} overflowWrap="anywhere">
            {t("Raffle ticket count: {{count}}", { count: raffleTickets })}
          </Text>
        </Box>
        <Flex boxSize={{ base: "112px", md: "156px" }} align="center" justify="center" bg="ui.accent.bg" borderRadius="2xl" flexShrink={0} overflow="hidden">
          <Image src={roundIcon} alt="UMF round mark" boxSize={{ base: "88px", md: "128px" }} maxW="100%" />
        </Flex>
      </Flex>
    </Card.Root>
  );
}
