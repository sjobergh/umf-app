import { Box, Button, Flex, Text, Avatar, Menu } from "@chakra-ui/react";
import { useAuth } from "../features/auth/useAuth";

export function Navbar({ onMenuToggle }: { onMenuToggle: () => void }) {
  const { user, logout } = useAuth();

  return (
    <Flex
      as="nav"
      h="60px"
      px={4}
      bg="ui-navbar-bg"
      borderBottom="1px solid"
      borderColor="ui-navbar-border"
      align="center"
      justify="space-between"
      w="full"
      zIndex={10}
      position="sticky"
      top={0}
    >
      {/* Left: Hamburger (mobile) + Brand */}
      <Flex align="center" gap={3}>
        <Button
          variant="ghost"
          size="sm"
          onClick={onMenuToggle}
          display={{ base: "flex", md: "none" }}
          p={2}
          _hover={{ bg: "ui.bg-hover" }}
        >
          <Box
            w={5}
            h={4}
            display="flex"
            flexDirection="column"
            justify="space-between"
          >
            <Box h={0.5} w="full" bg="ui-accent" borderRadius="sm" />
            <Box h={0.5} w="full" bg="ui-accent" borderRadius="sm" />
            <Box h={0.5} w="full" bg="ui-accent" borderRadius="sm" />
          </Box>
        </Button>
        <Flex align="center" gap={2}>
          <Box
            w={8}
            h={8}
            borderRadius="lg"
            bg="ui-accent"
            display="flex"
            align="center"
            justify="center"
            color="white"
            fontWeight={700}
            fontSize="sm"
          >
            U
          </Box>
          <Text
            fontWeight={600}
            fontSize="lg"
            color="ui-text.heading"
            display={{ base: "none", sm: "block" }}
          >
            UMF
          </Text>
        </Flex>
      </Flex>

      {/* Right: User Profile */}
      <Menu.Root>
        <Menu.Trigger asChild>
          <Button variant="ghost" size="sm">
            <Avatar.Root size="sm" color="white" bg="ui-accent">
              <Avatar.Fallback>"?"</Avatar.Fallback>
            </Avatar.Root>
            <Text
              display={{ base: "none", md: "block" }}
              color="ui-text"
              fontSize="sm"
              ml={2}
              maxW="120px"
              overflow="hidden"
              textOverflow="ellipsis"
              whiteSpace="nowrap"
            >
            {user.username}
            </Text>
          </Button>
        </Menu.Trigger>

        <Menu.Positioner>
          <Menu.Content p={2} borderRadius="lg">
            {user && (
              <Box
                px={3}
                py={2}
                borderBottom="1px solid"
                borderColor="ui.border"
              >
                <Text fontWeight={600} fontSize="sm" color="ui-text.heading">
                  {user.username}
                </Text>
              </Box>
            )}
            <Menu.Item value="logout" onClick={logout}>
              Sign Out
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Menu.Root>
    </Flex>
  );
}
