import { Box, Flex } from "@chakra-ui/react";
import { useState } from "react";
import { Navbar } from "../components/Navbar";
import { SideNav } from "../components/SideNav";
import { MobileMenu } from "../components/MobileMenu";

const navItems = [
  { id: "dashboard", label: "Dashboard", comingSoon: false },
  { id: "users", label: "User Management", comingSoon: true, badge: "New" },
  { id: "analytics", label: "Analytics", comingSoon: true, badge: "Soon" },
  { id: "settings", label: "Settings", comingSoon: true },
  { id: "reports", label: "Reports", comingSoon: true, badge: "Soon" },
  { id: "integrations", label: "Integrations", comingSoon: true, badge: "Soon" },
];

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeItem, setActiveItem] = useState("dashboard");

  return (
    <Box
      bg="ui.bg"
      minH="100svh"
      display="flex"
      flexDirection="column"
      overflow="hidden"
    >
      {/* Top Navbar */}
      <Navbar
        onMenuToggle={() => setMobileMenuOpen(true)}
        isMobileMenuOpen={mobileMenuOpen}
      />

      {/* Main Content Area */}
      <Flex flex={1} overflow="hidden">
        {/* Desktop Sidebar */}
        <Box
          display={{ base: "none", md: "flex" }}
          flexShrink={0}
          overflow="hidden"
        >
          <SideNav
            collapsed={sidebarCollapsed}
            onToggle={() => setSidebarCollapsed((c) => !c)}
            activeItem={activeItem}
            onItemSelect={setActiveItem}
          />
        </Box>

        {/* Mobile Menu Overlay */}
        <MobileMenu
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          items={navItems}
          activeItem={activeItem}
          onItemSelect={setActiveItem}
        />

        {/* Page Content */}
        <Box
          flex={1}
          overflow="auto"
          p={{ base: 4, md: 6, lg: 8 }}
          w="full"
        >
          <Box maxW="full">{children}</Box>
        </Box>
      </Flex>
    </Box>
  );
}
