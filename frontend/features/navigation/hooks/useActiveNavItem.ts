"use client";

import { usePathname } from "next/navigation";
import { isNavItemActive } from "@/lib/nav-active";

/**
 * Hook to detect if a navigation item is active based on the current route.
 *
 * Usage:
 *   const { isActive } = useActiveNavItem("/class-11-notes");
 *   return (
 *     <Link
 *       href="/class-11-notes"
 *       className={isActive ? "text-primary font-semibold" : "text-muted-foreground"}
 *     >
 *       Class 11 Notes
 *     </Link>
 *   );
 *
 * Rules:
 *   - A nav link owns whole path segments only: "/ai" matches "/ai" and "/ai/tutor",
 *     but NOT "/ai-quiz" (sibling route with prefix overlap).
 *   - Home ("/") receives special handling: "/" only matches "/" and "/home".
 *   - See lib/nav-active.ts for the full matching algorithm.
 */
export function useActiveNavItem(href: string): { isActive: boolean } {
  const pathname = usePathname();
  const isActive = isNavItemActive(pathname, href);

  return { isActive };
}
