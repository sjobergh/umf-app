import { Box, Flex } from "@chakra-ui/react";
import { useMemo, useState, type ReactNode } from "react";
import { useNavigate, useLocation } from "react-router";
import { Navbar } from "../components/Navbar";
import { SideNav } from "../components/SideNav";
import { MobileMenu } from "../components/MobileMenu";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard", comingSoon: false },
  { id: "events", label: "Events", icon: "events", comingSoon: false },
  { id: "active-event", label: "Active Event", icon: "activeEvent", comingSoon: false },
  { id: "users", label: "User Management", icon: "users", comingSoon: false },
  { id: "analytics", label: "Analytics", icon: "analytics", comingSoon: true, badge: "Soon" },
  { id: "settings", label: "Settings", icon: "settings", comingSoon: true },
  { id: "reports", label: "Reports", icon: "reports", comingSoon: true, badge: "Soon" },
  { id: "integrations", label: "Integrations", icon: "integrations", comingSoon: true, badge: "Soon" },
];

export function MainLayout({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const activeItem = useMemo(() => {
    const route = location.pathname.split("/")[1];
    return route || "dashboard";
  }, [location.pathname]);

  const handleItemSelect = (id: string) => {
    const item = navItems.find((navItem) => navItem.id === id);
    if (!item || item.comingSoon) return;
    navigate(`/${id}`);
  };

  return (
    <Box
      bg="ui.bg"
      color="ui.text"
      minH="100svh"
      display="flex"
      flexDirection="column"
      overflow="hidden"
    >
      {/* Top Navbar */}
      <Navbar onMenuToggle={() => setMobileMenuOpen(true)} />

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
            onItemSelect={handleItemSelect}
            navItems={navItems}
          />
        </Box>

        {/* Mobile Menu Overlay */}
        <MobileMenu
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          items={navItems}
          activeItem={activeItem}
          onItemSelect={handleItemSelect}
        />

        {/* Page Content */}
        <Box
          flex={1}
          overflow="auto"
          p={{ base: 4, md: 6, lg: 8 }}
          w="full"
          bg="linear-gradient(145deg, #fbfaf9 0%, #f4f1ee 52%, #efe6ff 100%)"
        >
          <Box maxW="1280px" mx="auto">{children}</Box>
        </Box>
      </Flex>
    </Box>
  );
}
