import { Box, Flex } from "@chakra-ui/react";
import { Role } from "@umf/shared/users";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate, useLocation } from "react-router";
import { Navbar } from "../components/Navbar";
import { SideNav, type NavGroup, type NavItem } from "../components/SideNav";
import { MobileMenu } from "../components/MobileMenu";
import { useAuth } from "../features/auth/useAuth";
import { useLocalization } from "../features/localization/LocalizationProvider";

const navGroups: NavGroup[] = [
  {
    label: "Festival",
    items: [
      { id: "dashboard", label: "Dashboard", icon: "dashboard", path: "/dashboard" },
      { id: "ratings", label: "Ratings", icon: "ratings", path: "/ratings" },
      { id: "raffle", label: "Live Raffle", icon: "activeEvent", path: "/raffle" },
      { id: "food-menu", label: "Food Menu", icon: "food", path: "/food-menu" },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "profile", label: "Profile", icon: "profile", path: "/profile" },
    ],
  },
  {
    label: "Administration",
    requiredRole: Role.ADMIN,
    items: [
      { id: "events", label: "Events", icon: "events", path: "/admin/events" },
      { id: "admin-food-menu", label: "Food Menu", icon: "food", path: "/admin/food-menu" },
      { id: "active-event", label: "Active Event", icon: "activeEvent", path: "/admin/active-event" },
      { id: "admin-ratings", label: "Movie Ratings", icon: "ratings", path: "/admin/movie-ratings" },
      { id: "users", label: "User Management", icon: "users", path: "/admin/users" },
    ],
  },
];

function getVisibleNavGroups(role?: Role): NavGroup[] {
  return navGroups
    .filter((group) => !group.requiredRole || group.requiredRole === role)
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => !item.requiredRole || item.requiredRole === role),
    }))
    .filter((group) => group.items.length > 0);
}

function getActiveItem(pathname: string, groups: NavGroup[]): string {
  const normalizedPath = pathname === "/" ? "/dashboard" : pathname;
  const activeItem = groups
    .flatMap((group) => group.items)
    .find((item) => normalizedPath === item.path || normalizedPath.startsWith(`${item.path}/`));

  return activeItem?.id ?? "dashboard";
}

export function MainLayout({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { t } = useLocalization();
  const visibleNavGroups = useMemo(
    () => getVisibleNavGroups(user?.role).map((group) => ({
      ...group,
      label: t(group.label),
      items: group.items.map((item) => ({ ...item, label: t(item.label) })),
    })),
    [t, user?.role],
  );
  const visibleNavItems = useMemo(() => visibleNavGroups.flatMap((group) => group.items), [visibleNavGroups]);
  const activeItem = useMemo(() => getActiveItem(location.pathname, visibleNavGroups), [location.pathname, visibleNavGroups]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleItemSelect = (id: string) => {
    const item: NavItem | undefined = visibleNavItems.find((navItem) => navItem.id === id);
    if (!item) return;
    navigate(item.path);
  };

  return (
    <Box
      bg="ui.bg"
      color="ui.text"
      h="100dvh"
      minH={0}
      display="flex"
      flexDirection="column"
      overflow="hidden"
      css={{
        "& button, & a[href], & input:not([type=hidden]), & textarea, & select, & [role='button'], & [role='checkbox'], & [role='menuitem'], & [role='radiogroup'], & label.film-checkbox": {
          minHeight: "44px",
        },
        "& button, & a[href], & input:not([type=hidden]), & textarea, & select, & [role='button'], & [role='checkbox'], & [role='menuitem']": {
          minWidth: "44px",
        },
      }}
    >
      {/* Top Navbar */}
      <Navbar onMenuToggle={() => setMobileMenuOpen(true)} />

      {/* Main Content Area */}
      <Flex flex={1} overflow="hidden" minW={0} minH={0}>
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
            navGroups={visibleNavGroups}
          />
        </Box>

        {/* Mobile Menu Overlay */}
        <MobileMenu
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          groups={visibleNavGroups}
          activeItem={activeItem}
          onItemSelect={handleItemSelect}
        />

        {/* Page Content */}
        <Box
          as="main"
          flex={1}
          minH={0}
          overflowY="auto"
          overflowX="hidden"
          p={{ base: 3, sm: 4, md: 6, lg: 8 }}
          overscrollBehavior="contain"
          w="full"
          minW={0}
          bg="ui.bg.gradient"
        >
          <Box maxW="1280px" mx="auto" minW={0} w="full">{children}</Box>
        </Box>
      </Flex>
    </Box>
  );
}
