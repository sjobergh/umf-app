import { Box, Button, Flex, Image, Text, VStack } from "@chakra-ui/react";
import { useEffect, useRef } from "react";
import filmIcon from "../assets/film_26.png";
import type { NavGroup } from "./SideNav";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  groups: NavGroup[];
  activeItem: string;
  onItemSelect: (id: string) => void;
}

export function MobileMenu({
  isOpen,
  onClose,
  groups,
  activeItem,
  onItemSelect,
}: MobileMenuProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, onClose]);

  return (
    <>
      {isOpen && (
        <Box
          position="fixed"
          inset={0}
          bg="ui.overlay"
          zIndex={40}
          onClick={onClose}
          animation="fadeIn 0.2s ease"
          display={{ base: "block", md: "none" }}
        />
      )}

      <Box
        position="fixed"
        top={0}
        left={0}
        bottom={0}
        w="280px"
        maxW="calc(100vw - 24px)"
        bg="ui.sidebar.bg"
        color="ui.sidebar.text"
        zIndex={50}
        transform={isOpen ? "translateX(0)" : "translateX(-100%)"}
        transition="transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
        visibility={isOpen ? "visible" : "hidden"}
        boxShadow={isOpen ? "2xl" : "none"}
        display={{ base: "flex", md: "none" }}
        flexDirection="column"
        overscrollBehavior="contain"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
      >
        <Flex justify="space-between" align="center" p={3} borderBottom="1px solid" borderColor="rgba(255, 255, 255, 0.12)" gap={2} minW={0}>
          <Flex align="center" gap={3} minW={0}>
            <Image src={filmIcon} alt="UMF film mark" boxSize="38px" objectFit="contain" flexShrink={0} />
            <Box minW={0}>
              <Text fontWeight={800} fontSize="lg" color="white" lineHeight="1">
                UMF
              </Text>
              <Text fontSize="xs" color="ui.sidebar.muted">
                Navigation
              </Text>
            </Box>
          </Flex>
          <Button ref={closeButtonRef} size="sm" variant="ghost" onClick={onClose} color="ui.sidebar.muted" minW="44px" minH="44px" aria-label="Close navigation" _hover={{ bg: "ui.sidebar.hover", color: "white" }}>
            ✕
          </Button>
        </Flex>

        <VStack align="stretch" flex={1} overflow="auto" p={2} gap={4}>
          {groups.map((group) => (
            <VStack key={group.label} align="stretch" gap={1}>
              <Text
                px={4}
                py={1}
                color="ui.sidebar.muted"
                fontSize="2xs"
                fontWeight={800}
                letterSpacing="0.12em"
                textTransform="uppercase"
              >
                {group.label}
              </Text>
              {group.items.map((item) => {
                const isActive = activeItem === item.id;
                return (
                  <Button
                    key={item.id}
                    w="full"
                    h="auto"
                    justifyContent="space-between"
                    alignItems="center"
                    gap={2}
                    variant="ghost"
                    bg={isActive ? "ui.accent" : "transparent"}
                    color={isActive ? "ui.accent.text" : "ui.sidebar.muted"}
                    borderRadius="xl"
                    px={{ base: 3, sm: 4 }}
                    py={3}
                    minH="44px"
                    whiteSpace="normal"
                    onClick={() => {
                      onItemSelect(item.id);
                      onClose();
                    }}
                    _hover={{ bg: isActive ? "ui.accent.hover" : "ui.sidebar.hover", color: isActive ? "ui.accent.text" : "white" }}
                    disabled={item.comingSoon}
                    _disabled={{ opacity: 0.68, cursor: "not-allowed" }}
                  >
                    <Text
                      fontSize="sm"
                      fontWeight={isActive ? 700 : 500}
                      lineHeight="1.25"
                      minW={0}
                      flex={1}
                      textAlign="start"
                      overflowWrap="anywhere"
                    >
                      {item.label}
                    </Text>
                    {item.comingSoon && (
                      <Box px={2} py={0.5} borderRadius="full" bg="whiteAlpha.200" color="white" fontSize="xs" fontWeight={700} flexShrink={0}>
                        {item.badge || "Soon"}
                      </Box>
                    )}
                  </Button>
                );
              })}
            </VStack>
          ))}
        </VStack>
      </Box>
    </>
  );
}
