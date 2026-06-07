import {
  LayoutDashboard,
  GraduationCap,
  Library,
  TrendingUp,
  Settings,
  User,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

/**
 * Primary navigation items shared by the sidebar and the mobile bottom nav.
 */
export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Learn", href: "/learn", icon: GraduationCap },
  { label: "Library", href: "/library", icon: Library },
  { label: "Progress", href: "/progress", icon: TrendingUp },
  { label: "Profile", href: "/profile", icon: User },
  { label: "Settings", href: "/settings", icon: Settings },
];

/**
 * Human-readable page titles keyed by pathname, used by the TopBar.
 */
export const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/learn": "Learn",
  "/library": "Library",
  "/progress": "Progress",
  "/profile": "Profile",
  "/settings": "Settings",
};
