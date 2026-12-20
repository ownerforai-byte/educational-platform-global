"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_TABS } from "@/lib/core/navigation";
import { ACCESS_LABELS } from "@/lib/core/access-level";
import { STUDY_NAV_ENABLED, activeStudyTab, navigationAccess } from "@/lib/core/study-navigation";
import { useSectionTierOverrides } from "@/lib/hooks/use-section-tiers";
import { useSession } from "@/features/auth/hooks/use-session";
import { isNavItemActive } from "@/lib/nav-active";
import { cn } from "@/lib/utils";

/**
 * Bottom tab bar — five thumb destinations.
 * A dashed outline identifies restricted destinations. Tapping opens the page (which
 * shows its own access requirements).
 * Hidden on lg+ (desktop sidebar). Phones and tablets share the same tab bar.
 */
export function BottomTabBar() {
  const pathname = usePathname();
  const { user } = useSession();
  const overrides = useSectionTierOverrides();
  const activeHref = STUDY_NAV_ENABLED ? activeStudyTab(pathname) : undefined;
  const tabs = APP_TABS.map((tab) => ({ ...tab, ...navigationAccess(tab.href, user, overrides) }))
    .filter((tab) => tab.visible);

  return (
    <nav
      data-rn-web-chrome=""
      aria-label="App tabs"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 lg:hidden",
        "border-t border-border/60 bg-background/95 backdrop-blur-xl",
        "supports-[backdrop-filter]:bg-background/80",
        "pb-safe-bottom select-none",
      )}
    >
      <ul className="flex items-stretch justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = STUDY_NAV_ENABLED ? activeHref === tab.href : isNavItemActive(pathname, tab.href);

          return (
            <li key={tab.href} className="min-w-0 flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                aria-label={tab.label}
                aria-description={tab.locked ? `Requires ${ACCESS_LABELS[tab.tier]}` : undefined}
                className={cn(
                  "group flex min-h-14 flex-col items-center justify-center gap-1",
                  "px-1 pt-1.5 text-[10px] font-semibold tracking-tight",
                  "transition-transform duration-150 active:scale-[0.94] touch-manipulation",
                  active
                    ? "text-primary"
                    : !tab.locked
                      ? "text-muted-foreground hover:text-foreground"
                      : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                    active && "bg-primary/10",
                    tab.locked && "border border-dashed border-current",
                  )}
                >
                  <Icon
                    className={cn("h-[18px] w-[18px]")}
                    strokeWidth={active ? 2.4 : 2}
                  />
                </span>
                <span className="max-w-full text-center leading-tight [overflow-wrap:anywhere]">{tab.short}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
