"use client";

import Link from "next/link";
import { Atom } from "lucide-react";
import { NavItems } from "./nav-items";
import { MobileDrawer } from "./mobile-drawer";

/**
 * Fixed Header Component
 * 
 * Professional fixed header at the top of the page with:
 * - Fixed position (stays at top while scrolling)
 * - Full width responsive layout
 * - Logo + brand name on left
 * - Navigation items on right (shown on desktop, hidden on mobile)
 * - Mobile hamburger menu with drawer (shown on mobile, hidden on desktop)
 * - Professional styling with shadow and backdrop blur
 * 
 * Requirements Met (Task 6):
 * - Fixed header with logo + brand name on left
 * - Navigation items on right (or hidden on mobile)
 * - Responsive design: logo + brand visible on mobile, full nav on desktop
 * - Professional styling with backdrop blur
 * - Sticky behavior (stays visible on scroll)
 * 
 * Task 7: Navigation Items Integration
 * - NavItems component renders 6 items: Home, Learn, Features, Plans, Contact, Sign In
 * - Desktop only: horizontal items (md breakpoint and up)
 * - Mobile: hidden (shown in drawer in task 8)
 * - Each item is a clickable link with active state highlighting
 * 
 * Task 8: Mobile Hamburger + Drawer
 * - Hamburger icon (Menu) visible on mobile only (<md breakpoint)
 * - Click opens slide-out drawer from left
 * - Drawer contains all 6 navigation items vertically
 * - Smooth slide animation (200ms) with Tailwind transforms
 * - Semi-transparent backdrop with fade effect
 * - Close button (X) in drawer top-right
 * - Closes on item click or backdrop click
 * - Full height drawer (80% width or 300px max)
 */
export function Header() {
  return (
    <header
      className={`
        fixed top-0 left-0 right-0 z-50
        border-b border-border/60
        bg-background/85 backdrop-blur-xl
        supports-[backdrop-filter]:bg-background/70
      `}
    >
      <div
        className={`
          flex h-16 items-center justify-between
          px-4 sm:px-6 lg:px-8
          gap-4
        `}
      >
        {/* Left Side: Logo + Brand Name */}
        <Link
          href="/"
          className={`
            flex shrink-0 items-center gap-2
            rounded-lg px-2 py-1.5
            transition-all hover:bg-muted/60
            group
          `}
          aria-label="Ravikisan's Platform — home"
          title="Ravikisan's Platform"
        >
          {/* Logo Icon */}
          <div
            className={`
              flex h-8 w-8 shrink-0 items-center justify-center
              rounded-lg
              bg-gradient-to-br from-primary to-primary/70
              shadow-md shadow-primary/20
              transition-transform group-hover:scale-105
            `}
          >
            <Atom className="h-5 w-5 text-white" strokeWidth={2.5} />
          </div>

          {/* Brand Name - Hidden on Mobile */}
          <span
            className={`
              hidden sm:inline
              font-semibold text-sm tracking-tight
              text-foreground
            `}
          >
            Ravikisan&apos;s Platform
          </span>
        </Link>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right Side: Navigation Items (Task 7) + Mobile Drawer (Task 8) */}
        {/* Desktop: NavItems renders 6 items horizontally (shown on md breakpoint and up) */}
        <NavItems />
        
        {/* Mobile: MobileDrawer with hamburger icon and slide-out drawer */}
        {/* Hamburger visible on mobile (<md), hidden on desktop */}
        {/* Drawer contains same 6 items vertically */}
        <MobileDrawer />
      </div>
    </header>
  );
}

export default Header;
