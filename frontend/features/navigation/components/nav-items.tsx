"use client";

import Link from "next/link";
import { useActiveNavItem } from "../hooks/useActiveNavItem";

/**
 * Navigation Items Component
 *
 * Renders horizontal navigation items for desktop header.
 * - Desktop only: hidden on mobile (use `hidden md:flex`)
 * - Renders as clickable links with active state highlighting
 * - Supports internal routes (Next.js Link) and external links (<a>)
 * - Styling: clean, readable, with hover effects
 *
 * Requirements Met:
 * - 6 navigation items: Home, Learn, Features, Plans, Contact, Sign In
 * - Desktop: horizontal items rendered in header (lg/md breakpoint and up)
 * - Mobile: hidden (shown in drawer via mobile-drawer.tsx in task 8)
 * - Each item is a clickable link (or external link for Contact)
 * - Styling: clean, readable, with hover effects
 * - Active state: highlights the current page link
 */

interface NavItemConfig {
  label: string;
  href: string;
  isExternal?: boolean;  // true for external URLs (Contact)
}

// Navigation items array with label, href, and isExternal flag
const NAV_ITEMS: NavItemConfig[] = [
  {
    label: "Home",
    href: "/home",
    isExternal: false,
  },
  {
    label: "Learn",
    href: "/subjects",
    isExternal: false,
  },
  {
    label: "Features",
    href: "/features",
    isExternal: false,
  },
  {
    label: "Plans",
    href: "/plans",
    isExternal: false,
  },
  {
    label: "Contact",
    href: "mailto:ravikisan1814@gmail.com",
    isExternal: true,
  },
  {
    label: "Sign In",
    href: "/login",
    isExternal: false,
  },
];

/**
 * Individual Navigation Item Component
 * Renders a single nav item with active state highlighting and hover effects
 */
function NavItem({ item }: { item: NavItemConfig }) {
  const { isActive } = useActiveNavItem(item.href);

  // Base styling for all nav items
  const baseStyles = `
    px-3 py-2 rounded-md
    text-sm font-medium
    transition-all duration-200
    relative
    focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
    focus-visible:ring-offset-background
  `;

  // Styling for inactive items
  const inactiveStyles = `
    text-muted-foreground
    hover:text-foreground hover:bg-muted/50
  `;

  // Styling for active items (current page)
  const activeStyles = `
    text-foreground
    bg-muted/60
    font-semibold
  `;

  const itemStyles = `${baseStyles} ${isActive ? activeStyles : inactiveStyles}`;

  // Render external links as <a> tags
  if (item.isExternal) {
    return (
      <a
        href={item.href}
        className={itemStyles}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${item.label} (opens in new window)`}
        title={item.label}
      >
        {item.label}
      </a>
    );
  }

  // Render internal links using Next.js Link component
  return (
    <Link
      href={item.href}
      className={itemStyles}
      aria-label={item.label}
      title={item.label}
    >
      {item.label}
    </Link>
  );
}

/**
 * Navigation Items Container
 *
 * Desktop only: renders horizontal navigation items for the header.
 * Hidden on mobile (task 8 handles mobile drawer).
 *
 * Usage in Header:
 *   <NavItems />
 *
 * Rendered as:
 *   <div class="hidden md:flex gap-6">
 *     <a href="/home">Home</a>
 *     <a href="/subjects">Learn</a>
 *     ... etc
 *   </div>
 */
export function NavItems() {
  return (
    <div
      className={`
        hidden md:flex
        items-center gap-1
        flex-wrap
      `}
      role="navigation"
      aria-label="Header navigation items"
    >
      {NAV_ITEMS.map((item) => (
        <NavItem key={item.href} item={item} />
      ))}
    </div>
  );
}

export default NavItems;
