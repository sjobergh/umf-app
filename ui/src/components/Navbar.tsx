import { Avatar, Box, Button, Flex, Image, Menu, Text } from "@chakra-ui/react";
import { useNavigate } from "react-router";
import { useAuth } from "../features/auth/useAuth";
import { NotificationMenuToggle } from "../features/notifications/NotificationMenuToggle";
import { useColorMode } from "../features/theme/ColorModeProvider";
import { useLocalization } from "../features/localization/LocalizationProvider";
import { languageNames, type Language } from "../features/localization/translations";
import flagIcon from "../assets/flag_26.png";

const languages: Language[] = ["en", "fi"];

export function Navbar({ onMenuToggle }: { onMenuToggle: () => void }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isDark, toggleColorMode } = useColorMode();
  const { language, setLanguage, t } = useLocalization();
  const initial = user?.username?.charAt(0).toUpperCase() || "?";
  const themeLabel = isDark ? t("Switch to light theme") : t("Switch to dark theme");

  return (
    <Flex
      as="nav"
      h="64px"
      px={{ base: 3, sm: 4, md: 6 }}
      bg="ui.navbar.bg"
      backdropFilter="blur(14px)"
      borderBottom="1px solid"
      borderColor="ui.navbar.border"
      align="center"
      justify="space-between"
      w="full"
      zIndex={10}
      position="sticky"
      top={0}
      minW={0}
      color="ui.text"
    >
      <Flex align="center" gap={{ base: 2, sm: 3 }} minW={0}>
        <Button
          variant="ghost"
          size="sm"
          onClick={onMenuToggle}
          display={{ base: "flex", md: "none" }}
          p={2}
          minW="44px"
          minH="44px"
          flexShrink={0}
          color="ui.accent"
          _hover={{ bg: "ui.accent.bg" }}
          aria-label={t("Open navigation")}
        >
          <Box w={5} h={4} display="flex" flexDirection="column" justifyContent="space-between">
            <Box h={0.5} w="full" bg="currentColor" borderRadius="sm" />
            <Box h={0.5} w="full" bg="currentColor" borderRadius="sm" />
            <Box h={0.5} w="full" bg="currentColor" borderRadius="sm" />
          </Box>
        </Button>

        <Flex align="center" gap={{ base: 2, sm: 3 }} minW={0}>
          <Flex
            w={10}
            h={10}
            borderRadius="xl"
            bg="ui.accent.bg"
            border="1px solid"
            borderColor="ui.accent.border"
            align="center"
            justify="center"
            overflow="hidden"
            flexShrink={0}
          >
            <Image src={flagIcon} alt="UMF flag" boxSize="32px" objectFit="contain" />
          </Flex>
          <Box display={{ base: "none", sm: "block" }} minW={0}>
            <Text fontWeight={800} fontSize="lg" color="ui.text.heading" lineHeight="1">
              UMF
            </Text>
            <Text fontSize="xs" color="ui.text.muted" mt={0.5}>
              {t("Ulvila Movie Festival")}
            </Text>
          </Box>
        </Flex>
      </Flex>

      <Flex align="center" gap={1} flexShrink={0}>
        <Button
          variant="ghost"
          size="sm"
          minW="44px"
          minH="44px"
          flexShrink={0}
          color="ui.text"
          aria-label={themeLabel}
          aria-pressed={isDark}
          title={themeLabel}
          onClick={toggleColorMode}
          _hover={{ bg: "ui.accent.bg" }}
        >
          <Box aria-hidden="true" fontSize="lg" lineHeight="1">
            {isDark ? "☀" : "☾"}
          </Box>
          <Text display={{ base: "none", lg: "block" }} fontSize="sm" fontWeight={600} ml={2}>
            {isDark ? t("Light") : t("Dark")}
          </Text>
        </Button>

        <Menu.Root>
          <Menu.Trigger asChild>
            <Button
              variant="ghost"
              size="sm"
              minW="44px"
              minH="44px"
              flexShrink={0}
              aria-label={t("Open language menu")}
              title={t("Current language: {{language}}", { language: languageNames[language] })}
              _hover={{ bg: "ui.accent.bg" }}
            >
              <Box aria-hidden="true" fontSize="md" lineHeight="1">
                🌐
              </Box>
              <Text display={{ base: "none", lg: "block" }} fontSize="sm" fontWeight={600} ml={2}>
                {language.toUpperCase()}
              </Text>
            </Button>
          </Menu.Trigger>
          <Menu.Positioner>
            <Menu.Content
              p={2}
              borderRadius="xl"
              bg="ui.surface"
              borderColor="ui.border"
              boxShadow="soft"
              maxW="calc(100vw - 24px)"
            >
              <Box px={3} py={2} borderBottom="1px solid" borderColor="ui.border">
                <Text fontWeight={700} fontSize="sm" color="ui.text.heading">
                  {t("Language")}
                </Text>
              </Box>
              {languages.map((item) => (
                <Menu.Item
                  key={item}
                  value={`language-${item}`}
                  onClick={() => setLanguage(item)}
                  color="ui.text"
                  minH="44px"
                >
                  {languageNames[item]}{item === language ? " ✓" : ""}
                </Menu.Item>
              ))}
            </Menu.Content>
          </Menu.Positioner>
        </Menu.Root>

        <Menu.Root>
          <Menu.Trigger asChild>
            <Button
              variant="ghost"
              size="sm"
              minW="44px"
              minH="44px"
              flexShrink={0}
              aria-label={t("Open user menu")}
              _hover={{ bg: "ui.accent.bg" }}
            >
              <Avatar.Root size="sm" color="ui.accent.text" bg="ui.accent">
                <Avatar.Fallback>{initial}</Avatar.Fallback>
              </Avatar.Root>
              <Text
                display={{ base: "none", md: "block" }}
                color="ui.text"
                fontSize="sm"
                ml={2}
                maxW="140px"
                overflow="hidden"
                textOverflow="ellipsis"
                whiteSpace="nowrap"
                fontWeight={600}
                title={user?.username}
              >
                {user?.username}
              </Text>
            </Button>
          </Menu.Trigger>

          <Menu.Positioner>
            <Menu.Content
              p={2}
              borderRadius="xl"
              bg="ui.surface"
              borderColor="ui.border"
              boxShadow="soft"
              maxW="calc(100vw - 24px)"
            >
              {user && (
                <Box px={3} py={2} borderBottom="1px solid" borderColor="ui.border" minW={0}>
                  <Text fontWeight={700} fontSize="sm" color="ui.text.heading" overflowWrap="anywhere">
                    {user.username}
                  </Text>
                  <Text fontSize="xs" color="ui.text.muted" overflowWrap="anywhere">
                    {user.role}
                  </Text>
                </Box>
              )}
              <NotificationMenuToggle />
              <Menu.Item value="profile" onClick={() => navigate("/profile")} color="ui.text" minH="44px">
                {t("Profile")}
              </Menu.Item>
              <Menu.Item value="logout" onClick={logout} color="ui.text" minH="44px">
                {t("Sign out")}
              </Menu.Item>
            </Menu.Content>
          </Menu.Positioner>
        </Menu.Root>
      </Flex>
    </Flex>
  );
}
