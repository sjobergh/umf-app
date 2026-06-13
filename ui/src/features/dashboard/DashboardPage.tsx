import { Box, Card, Flex, Heading, Image, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import filmIcon from "../../assets/film_26.png";
import flagIcon from "../../assets/flag_26.png";
import roundIcon from "../../assets/round_26.png";

const cards = [
  {
    title: "Submit films",
    description: "Movie submissions will live here once the festival catalogue is enabled.",
    image: filmIcon,
  },
  {
    title: "Festival schedule",
    description: "Plan screenings, rooms and watch order with a readable festival view.",
    image: flagIcon,
  },
  {
    title: "Audience ratings",
    description: "Collect scores after screenings and reveal the festival favourites.",
    image: roundIcon,
  },
];

export function DashboardPage() {
  return (
    <Stack gap={8}>
      <Card.Root
        overflow="hidden"
        borderRadius="2xl"
        bg="ui.surface"
        borderColor="ui.border"
        boxShadow="soft"
      >
        <Flex
          direction={{ base: "column", md: "row" }}
          align={{ base: "flex-start", md: "center" }}
          justify="space-between"
          gap={6}
          p={{ base: 6, md: 8 }}
          position="relative"
        >
          <Box maxW="680px" position="relative" zIndex={1}>
            <Text color="ui.accent" fontWeight={800} textTransform="uppercase" letterSpacing="0.12em" fontSize="xs">
              Ulvila Movie Festival
            </Text>
            <Heading size={{ base: "2xl", md: "3xl" }} color="ui.text.heading" mt={3} letterSpacing="-0.04em">
              Festival dashboard
            </Heading>
            <Text color="ui.text" fontSize={{ base: "md", md: "lg" }} mt={4} maxW="58ch">
              Manage the private movie festival from one place. The visual style now follows the purple,
              black and warm-white artwork in the app assets.
            </Text>
          </Box>

          <Flex
            boxSize={{ base: "128px", md: "180px" }}
            align="center"
            justify="center"
            bg="ui.accent.bg"
            border="1px solid"
            borderColor="ui.accent.border"
            borderRadius="2xl"
            flexShrink={0}
            position="relative"
            zIndex={1}
          >
            <Image src={roundIcon} alt="UMF round mark" boxSize={{ base: "104px", md: "150px" }} objectFit="contain" />
          </Flex>
        </Flex>
      </Card.Root>

      <SimpleGrid columns={{ base: 1, md: 3 }} gap={5}>
        {cards.map((card) => (
          <Card.Root key={card.title} p={5} borderRadius="2xl" bg="ui.surface" borderColor="ui.border" boxShadow="soft">
            <Stack gap={4}>
              <Flex boxSize="58px" borderRadius="xl" bg="ui.accent.bg" align="center" justify="center">
                <Image src={card.image} alt="" boxSize="44px" objectFit="contain" aria-hidden="true" />
              </Flex>
              <Box>
                <Heading size="md" color="ui.text.heading">
                  {card.title}
                </Heading>
                <Text color="ui.text.muted" mt={2}>
                  {card.description}
                </Text>
              </Box>
            </Stack>
          </Card.Root>
        ))}
      </SimpleGrid>
    </Stack>
  );
}
