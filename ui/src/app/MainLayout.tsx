import { Box, Button, Flex, HStack, VStack } from "@chakra-ui/react";

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <Flex flexDir="column">
      <Box bg="tan" p="4">
        UMF - Nav Bar
      </Box>
      <HStack align="stretch" flex={1} gap={0} w="full">
        <VStack align="stretch">
          <Button color="violet">Left Button</Button>
          <VStack align="stretch" flex={1} overflow="auto">
            <Box as="main" flex={1} p={4}>
              {children}
            </Box>
          </VStack>
        </VStack>
      </HStack>
    </Flex>
  );
}
