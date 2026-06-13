import { Box, Button, Flex, Text, VStack } from "@chakra-ui/react";
import { useEffect } from "react";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  items: { id: string; label: string; comingSoon: boolean; badge?: string }[];
  activeItem: string;
  onItemSelect: (id: string) => void;
}

export function MobileMenu({
  isOpen,
  onClose,
  items,
  activeItem,
  onItemSelect,
}: MobileMenuProps) {
  // Close on escape key
  useEffect(() => {
    if (isOpen) {
      const handleEsc = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", handleEsc);
      return () => window.removeEventListener("keydown", handleEsc);
    }
  }, [isOpen, onClose]);

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <Box
          position="fixed"
          inset={0}
          bg="ui-overlay"
          zIndex={40}
          onClick={onClose}
          animation="fadeIn 0.2s ease"
        />
      )}

      {/* Slide-in Menu */}
      <Box
        position="fixed"
        top={0}
        left={0}
        bottom={0}
        w="260px"
        maxW="80vw"
        bg="ui-navbar-bg"
        zIndex={50}
        transform={isOpen ? "translateX(0)" : "translateX(-100%)"}
        transition="transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
        boxShadow={isOpen ? "lg" : "none"}
        display="flex"
        flexDirection="column"
      >
        {/* Header */}
        <Flex justify="space-between" align="center" p={4} borderBottom="1px solid" borderColor="ui.border">
          <Text fontWeight={700} fontSize="lg" color="ui-text.heading">
            UMF
          </Text>
          <Button size="sm" variant="ghost" onClick={onClose} color="ui-text">
            ✕
          </Button>
        </Flex>

        {/* Nav Items */}
        <VStack align="stretch" flex={1} overflow="auto" py={2} gap={0}>
          {items.map((item) => {
            const isActive = activeItem === item.id;
            return (
              <Button
                key={item.id}
                w="full"
                justifyContent="space-between"
                variant={isActive ? "subtle" : "ghost"}
                colorPalette={isActive ? "umf" : undefined}
                bg={isActive ? "ui-accent.bg" : undefined}
                color={isActive ? "ui-accent" : "ui-text"}
                borderRadius="0"
                px={4}
                py={3}
                onClick={() => {
                  onItemSelect(item.id);
                  onClose();
                }}
                disabled={item.comingSoon}
                justifyContent="space-between"
              >
                <Text fontSize="sm" fontWeight={isActive ? 600 : 400}>
                  {item.label}
                </Text>
                {item.comingSoon && (
                  <Box
                    px={2}
                    py={0.5}
                    borderRadius="full"
                    bg="ui-accent"
                    color="white"
                    fontSize="xs"
                    fontWeight={600}
                  >
                    {item.badge || "Soon"}
                  </Box>
                )}
              </Button>
            );
          })}
        </VStack>
      </Box>
    </>
  );
}
