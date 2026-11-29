"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useActiveNavItem } from "../hooks/useActiveNavItem";

/**
 * Mobile Navigation Drawer Component
 *
 * Task 8: Create mobile hamburger menu + drawer
 * 
 * Features:
 * - Hamburger icon visible on mobile (< md breakpoint)
 * - Click hamburger opens slide-out drawer from left
 * - Drawer contains all 6 navigation items vertically:
 *   Home, Learn, Features, Plans, Contact, Sign In
 * - Close button (X) in drawer top-right
 * - Close on item click (auto-close after navigation)
 * - Semi-transparent backdrop with fade (click to close)
 * - Smooth slide animation (200ms) from left with Tailwind transforms
 * - Drawer width: 80% or 300px max on mobile
 * - Full height drawer with vertical navigation items
 * - Active state highlighting for current page
 */

interface NavItemConfig {
  label: string;
  href: string;
  isExternal?: boolean;
}

// 6 Navigation items - same as header desktop nav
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
    href: "mailto:contact@ravikisan.com",
    isExternal: true,
  },
  {
    label: "Sign In",
    href: "/auth/login",
    isExternal: false,
  },
];

/**
 * Individual Mobile Navigation Item
 * Renders a single item with active state highlighting and hover effects
 */
function MobileNavItem({ item }: { item: NavItemConfig }) {
  const { isActive } = useActiveNavItem(item.href);

  // Base styling for all items
  const baseStyles = `
    px-4 py-3 rounded-lg
    text-sm font-medium
    transition-all duration-150
    focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-1
  `;

  // Styling for inactive items
  const inactiveStyles = `
    text-foreground hover:text-primary
    bg-transparent hover:bg-muted
  `;

  // Styling for active items (current page)
  const activeStyles = `
    text-primary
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
    <Link href={item.href} className={itemStyles} aria-label={item.label} title={item.label}>
      {item.label}
    </Link>
  );
}

export function MobileDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close drawer on escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen]);

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      // Focus on drawer for accessibility
      drawerRef.current?.focus();
    } else {
      document.body.style.overflow = "";
      triggerRef.current?.focus();
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleBackdropClick = () => {
    setIsOpen(false);
  };

  const handleItemClick = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* Hamburger Icon - Visible on mobile only (<md breakpoint) */}
      <button
        ref={triggerRef}
        onClick={() => setIsOpen(true)}
        className={cn(
          "md:hidden",
          "h-10 w-10",
          "flex items-center justify-center",
          "rounded-lg",
          "border border-border/60",
          "bg-background hover:bg-muted",
          "text-foreground",
          "transition-colors duration-200",
          "focus:outline-none focus:ring-2 focus:ring-primary"
        )}
        aria-label="Open navigation menu"
        aria-expanded={isOpen}
        aria-controls="mobile-nav-drawer"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Drawer Backdrop + Panel */}
      {isOpen && (
        <>
          {/* Semi-transparent Backdrop with Fade Animation */}
          <div
            onClick={handleBackdropClick}
            className={cn(
              "fixed inset-0 z-40",
              "bg-black/50 backdrop-blur-sm",
              "animate-in fade-in duration-200"
            )}
            aria-hidden="true"
          />

          {/* Slide-out Drawer from Left */}
          <div
            ref={drawerRef}
            id="mobile-nav-drawer"
            role="navigation"
            aria-label="Mobile navigation"
            tabIndex={-1}
            className={cn(
              "fixed inset-y-0 left-0 z-50",
              "w-[80%] max-w-xs",
              "bg-background border-r border-border/60",
              "shadow-xl",
              "transform transition-transform duration-200 ease-out",
              "translate-x-0 animate-in slide-in-from-left-80",
              "overflow-y-auto",
              "flex flex-col"
            )}
          >
            {/* Drawer Header with Close Button */}
            <div className="sticky top-0 z-10 flex items-center justify-between p-4 border-b border-border/60 bg-background/95 backdrop-blur-sm">
              <h2 className="text-lg font-semibold text-foreground">Menu</h2>

              {/* Close Button (X icon) in top-right */}
              <button
                onClick={() => setIsOpen(false)}
                className={cn(
                  "h-9 w-9",
                  "flex items-center justify-center",
                  "rounded-lg",
                  "border border-border/40",
                  "bg-muted hover:bg-muted/80",
                  "text-foreground",
                  "transition-colors duration-200",
                  "focus:outline-none focus:ring-2 focus:ring-primary"
                )}
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Navigation Items - Vertical List (6 items) */}
            <nav className="flex-1 overflow-y-auto">
              <ul className="space-y-1 p-4">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <div onClick={handleItemClick}>
                      <MobileNavItem item={item} />
                    </div>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </>
      )}
    </>
  );
}

export default MobileDrawer;
