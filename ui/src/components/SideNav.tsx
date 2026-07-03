import {
  Box,
  Button,
  Flex,
  Image,
  Text,
  Stack,
  Tooltip,
  useBreakpointValue,
} from "@chakra-ui/react";
import type { Role } from "@umf/shared/users";
import { useAuth } from "../features/auth/useAuth";
import filmIcon from "../assets/film_26.png";
import { useLocalization } from "../features/localization/LocalizationProvider";

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  requiredRole?: Role;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
  requiredRole?: Role;
}

// Icon component using inline SVG paths
function Icon({ name, size = 5 }: { name: string; size?: number }) {
  const paths: Record<string, string> = {
    dashboard: "M3 3h8v8H3zM14 3h8v4h-8zM3 13h8v8H3zM14 13h8v8h-8z",
    ratings:
      "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
    events:
      "M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V9h14v10zM7 11h5v5H7z",
    activeEvent:
      "M12 2l2.39 6.99h7.36l-5.95 4.32 2.27 7.01L12 16l-6.07 4.32 2.27-7.01-5.95-4.32h7.36L12 2z",
    food:
      "M8 2h2v8H8V2zm-3 0h2v8H5V2zm6 0h2v8c0 2.21-1.79 4-4 4v8H7v-8c-2.21 0-4-1.79-4-4V2h2v8c0 1.1.9 2 2 2s2-.9 2-2V2zm7 0c1.66 0 3 1.34 3 3v17h-2v-7h-3V5c0-1.66 1.34-3 3-3z",
    users:
      "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
    profile:
      "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
  };

  return (
    <svg width={`${size * 4}px`} height={`${size * 4}px`} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={paths[name] || ""} />
    </svg>
  );
}

export function SideNav({
  collapsed,
  onToggle,
  activeItem,
  onItemSelect,
  navGroups,
}: {
  collapsed: boolean;
  onToggle: () => void;
  activeItem: string;
  onItemSelect: (id: string) => void;
  navGroups: NavGroup[];
}) {
  const { user } = useAuth();
  const { t } = useLocalization();
  const isCollapsed = useBreakpointValue({ base: true, md: collapsed });

  return (
    <Flex
      as="aside"
      direction="column"
      w={isCollapsed ? "68px" : "240px"}
      h="full"
      minH={0}
      bg="ui.sidebar.bg"
      color="ui.sidebar.text"
      borderRight="1px solid"
      borderColor="rgba(255, 255, 255, 0.10)"
      overflow="hidden"
      transition="width 0.2s ease"
      flexShrink={0}
      boxShadow="8px 0 28px rgba(8, 6, 13, 0.16)"
    >
      {!isCollapsed && (
        <Flex align="center" gap={3} px={4} pt={4} pb={2} minW={0}>
          <Image src={filmIcon} alt="UMF film mark" boxSize="42px" objectFit="contain" flexShrink={0} />
          <Box minW={0}>
            <Text color="white" fontWeight={800} lineHeight="1">
              {t("Festival")}
            </Text>
            <Text color="ui.sidebar.muted" fontSize="xs">
              {t("Private screenings")}
            </Text>
          </Box>
        </Flex>
      )}

      {/* Toggle Button */}
      <Box p={2}>
        <Button
          w="full"
          size="xs"
          minH="44px"
          minW="44px"
          variant="ghost"
          onClick={onToggle}
          justifyContent={isCollapsed ? "center" : "space-between"}
          color="ui.sidebar.muted"
          _hover={{ bg: "ui.sidebar.hover", color: "white" }}
        >
          <Text fontSize="xs" fontWeight={600}>
            {isCollapsed ? "" : t("Navigation")}
          </Text>
          <Box
            transform={isCollapsed ? "rotate(180deg)" : "rotate(0deg)"}
            transition="transform 0.2s ease"
          >
            {"◀"}
          </Box>
        </Button>
      </Box>

      {/* Nav Items */}
      <Stack
        flex={1}
        overflow="auto"
        py={2}
        gap={3}
        px={2}
      >
        {navGroups.map((group) => (
          <Stack key={group.label} gap={0}>
            {!isCollapsed && (
              <Text
                px={3}
                py={1.5}
                color="ui.sidebar.muted"
                fontSize="2xs"
                fontWeight={800}
                letterSpacing="0.12em"
                textTransform="uppercase"
              >
                {group.label}
              </Text>
            )}
            {group.items.map((item) => {
              const isActive = activeItem === item.id;
              return (
                <Tooltip.Root key={item.id} disabled={!isCollapsed} positioning={{ placement: "right" }}>
                  <Tooltip.Trigger asChild>
                    <Box w="full">
                      <Button
                        w="full"
                        size="sm"
                        minH="44px"
                        minW="44px"
                        variant="ghost"
                        justifyContent={isCollapsed ? "center" : "flex-start"}
                        gap={isCollapsed ? 0 : 3}
                        bg={isActive ? "ui.accent" : "transparent"}
                        color={isActive ? "ui.accent.text" : "ui.sidebar.muted"}
                        borderRadius="xl"
                        px={isCollapsed ? 0 : 3}
                        py={2}
                        my={0.5}
                        onClick={() => onItemSelect(item.id)}
                        _hover={{ bg: isActive ? "ui.accent.hover" : "ui.sidebar.hover", color: isActive ? "ui.accent.text" : "white" }}
                        position="relative"
                      >
                        <Icon name={item.icon} />
                        {!isCollapsed && (
                          <>
                            <Text
                              fontSize="sm"
                              fontWeight={isActive ? 600 : 400}
                              flex={1}
                              minW={0}
                              textAlign="start"
                              overflow="hidden"
                              textOverflow="ellipsis"
                              whiteSpace="nowrap"
                            >
                              {item.label}
                            </Text>
                          </>
                        )}
                      </Button>
                    </Box>
                  </Tooltip.Trigger>
                  <Tooltip.Positioner>
                    <Tooltip.Content
                      bg="ui.tooltip.bg"
                      color="ui.tooltip.text"
                      px={2}
                      py={1}
                      borderRadius="md"
                      fontSize="xs"
                      whiteSpace="nowrap"
                    >
                      {`${group.label}: ${item.label}`}
                      <Tooltip.Arrow />
                    </Tooltip.Content>
                  </Tooltip.Positioner>
                </Tooltip.Root>
              );
            })}
          </Stack>
        ))}
      </Stack>

      {/* Footer with user info */}
      {!isCollapsed && user && (
        <Box borderTop="1px solid" borderColor="rgba(255, 255, 255, 0.12)" p={3}>
          <Flex align="center" gap={2}>
            <Box
              w={8}
              h={8}
              borderRadius="full"
              bg="ui.accent"
              display="flex"
              alignItems="center"
              justifyContent="center"
              color="ui.accent.text"
              fontSize="xs"
              fontWeight={800}
              flexShrink={0}
            >
              {user.username.charAt(0).toUpperCase()}
            </Box>
            <Box overflow="hidden" minW={0}>
              <Text
                fontSize="sm"
                fontWeight={700}
                color="white"
                overflow="hidden"
                textOverflow="ellipsis"
                whiteSpace="nowrap"
              >
                {user?.username}
              </Text>
              <Text fontSize="xs" color="ui.sidebar.muted">
                {user.role}
              </Text>
            </Box>
          </Flex>
        </Box>
      )}
    </Flex>
  );
}
