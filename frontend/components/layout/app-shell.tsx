"use client";

import { useEffect, useState, useSyncExternalStore, Suspense } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen, Atom, Bell, Inbox } from "lucide-react";
import { useSession } from "@/features/auth/hooks/use-session";
import { navigationAccess, STUDY_NAV_ENABLED } from "@/lib/core/study-navigation";
import { useSectionTierOverrides } from "@/lib/hooks/use-section-tiers";
import { Button } from "@/components/ui/button";
import { MobileNav } from "./mobile-nav";
import { HeaderClock } from "./header-clock";
import { RevisionNoticePopup } from "./revision-notice-popup";
import { BottomTabBar } from "./bottom-tab-bar";
import { SidebarNavigation } from "./sidebar-navigation";
import { BackButton } from "@/components/navigation/back-button";
import { GlobalSearch } from "./global-search";
import { CreditBadge } from "./credit-badge";
import { UserNav } from "./user-nav";
import { PlatformGuideWidget } from "@/components/home/platform-guide-widget";
import { AIWidget } from "./ai-widget";
import { PageAgentOverlay } from "@/features/page-agent";
import { QuickToolsLauncher } from "@/features/shell/quick-tools-launcher";
import { EnableNotificationsModal } from "@/components/common/enable-notifications-modal";
import { Footer } from "./footer";
import { useMediaQuery } from "@/lib/use-media-query";
import { key } from "@/lib/scoped-storage";
import {
  PREFERENCES_NAMESPACE,
  scheduleNamespacePush,
} from "@/lib/state/user-state";
import { isAndroidNativeShell } from "@/lib/native-android";

interface AppShellProps {
  children: React.ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
}

export function AppShell({ children, breadcrumbs }: AppShellProps) {
  const pathname = usePathname();
  const isChatRoom = pathname === "/chat" || pathname.startsWith("/chat/");
  const { user } = useSession();
  // THE PLAN (plan.md §3 row "Search"): the global search input opens at the
  // Search section's rung — the same tier the public /plans matrix shows.
  const overrides = useSectionTierOverrides();
  const search = navigationAccess("/search", user, overrides);
  const searchUnlocked = search.visible && !search.locked;
  const inbox = navigationAccess("/notifications", user, overrides);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notifModalOpen, setNotifModalOpen] = useState(false);
  const [notifPermissionOverride, setNotifPermissionOverride] = useState<NotificationPermission | null>(null);
  const browserNotifPermission = useSyncExternalStore(
    () => () => {},
    () => (typeof window !== "undefined" && "Notification" in window ? Notification.permission : "unsupported"),
    () => "unsupported" as const,
  );
  const notifPermission = notifPermissionOverride ?? browserNotifPermission;
  const inNativeApp = useSyncExternalStore(
    (cb) => {
      window.addEventListener("rn-native-ready", cb);
      return () => window.removeEventListener("rn-native-ready", cb);
    },
    () => isAndroidNativeShell(),
    () => false,
  );
  const studySurface =
    !!pathname &&
    (pathname.includes("/topics/") ||
      pathname.includes("/chapters/") ||
      pathname.startsWith("/notes/"));
  const flushStudy = inNativeApp && studySurface && !isChatRoom;
  // Three shells: phone and tablet share bottom tabs + drawer (footer on
  // tablet only, below lg). Desktop (lg+) uses the persistent sidebar.
  const isDesktop = useMediaQuery("(min-width: 1024px)", true);
  const navCollapsed = !isDesktop || sidebarCollapsed;

  useEffect(() => {
    try {
      const savedSidebar = localStorage.getItem(key("sidebar-collapsed"));
      if (savedSidebar !== null) {
        setSidebarCollapsed(savedSidebar === "true");
      }
    } catch { /* Storage may be unavailable in private/embedded browsers. */ }
    setPreferencesLoaded(true);
  }, []);

  useEffect(() => {
    if (!preferencesLoaded) return;
    try {
      localStorage.setItem(key("sidebar-collapsed"), String(sidebarCollapsed));
      scheduleNamespacePush(PREFERENCES_NAMESPACE, { sidebarCollapsed });
    } catch { /* Optional preference. */ }
  }, [sidebarCollapsed, preferencesLoaded]);

  return (
    <div
      className={
        isChatRoom
          ? "flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden bg-background"
          : `flex min-h-screen flex-col bg-background pb-tabbar lg:pb-0 ${inNativeApp ? "standalone-app" : ""}`
      }
    >
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-background focus:px-4 focus:py-3 focus:text-primary focus:shadow-lg">Skip to content</a>
      <header
        data-rn-web-chrome=""
        className={
          inNativeApp && flushStudy
            ? "pt-safe-top sticky top-0 z-40 border-b border-border/40 bg-background/95"
            : "pt-safe-top sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70 translate-y-0"
        }
      >
        <div className="grid min-h-12 lg:min-h-14 grid-cols-[auto_minmax(0,1fr)] lg:grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 px-4 lg:px-6 py-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <MobileNav />

            <Button
              variant="ghost"
              size="icon"
              className="hidden lg:flex h-8 w-8 rounded-xl shrink-0"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed
                ? <PanelLeftOpen className="h-4 w-4" />
                : <PanelLeftClose className="h-4 w-4" />
              }
            </Button>

            {/* The brand opens the public home for guests and the matching tier
                home for a signed-in viewer. */}
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2 rounded-xl px-1.5 py-1 transition-all hover:bg-muted/60 group"
              aria-label="Ravikisan's Platform — home"
              title="Ravikisan's Platform"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/70 shadow-md shadow-primary/20 transition-transform group-hover:scale-105">
                <span className="text-sm font-extrabold text-white">R</span>
              </div>
              {!inNativeApp && (
                <span className="hidden md:inline font-semibold text-sm tracking-tight text-foreground">Ravikisan&apos;s Platform</span>
              )}
            </Link>
          </div>

          {/* Center group — search + the CEE square, centered in the header
              (owner 2026-11-09: "make the position of square of cee in center
              in header"). */}
          {!inNativeApp && (searchUnlocked || user) && (
            <div className="col-span-2 row-start-2 flex min-w-0 items-center justify-center gap-2 px-1 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:px-4">
              {searchUnlocked && <GlobalSearch />}
              {user && (
                <Link
                  href="/periodic-table"
                  className="inline-flex shrink-0 items-center gap-1.5 px-2.5 min-h-10 lg:min-h-8 rounded-xl border border-teal-500/30 bg-teal-500/10 text-xs font-semibold text-teal-600 dark:text-teal-400 hover:bg-teal-500/20 transition-all shadow-sm whitespace-nowrap"
                  title="118-Element CEE Periodic Table & Chemistry Question Bank"
                  aria-label="Periodic table and CEE chemistry question bank"
                >
                  <Atom className="h-3.5 w-3.5 text-teal-500" />
                  <span className="hidden sm:inline">Periodic Table</span>
                  <span className="inline-flex items-center justify-center rounded-md px-1.5 py-1 text-[9px] font-extrabold uppercase leading-none bg-teal-500/20 text-teal-700 dark:text-teal-300">CEE</span>
                </Link>
              )}
            </div>
          )}

          <div className="col-start-2 row-start-1 flex items-center justify-end gap-1.5 shrink-0 lg:col-start-3">

            <HeaderClock className="!flex" />
            {!inNativeApp && user && (notifPermission === "default" || notifPermission === "denied") && (
              <button
                type="button"
                onClick={() => setNotifModalOpen(true)}
                aria-label="Enable notifications"
                title="Enable notifications"
                className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
              </button>
            )}
            {STUDY_NAV_ENABLED && !inNativeApp && user && inbox.visible && !inbox.locked && (
              <Link
                href="/notifications"
                aria-label="Inbox"
                title="Notifications"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Inbox className="h-5 w-5" />
              </Link>
            )}

            <CreditBadge className="hidden sm:flex" />

            <div className="ml-1 h-4 w-px bg-border/60" />
            <Suspense fallback={<div className="h-8 w-8 animate-pulse rounded-full bg-muted/40" />}>
              <UserNav />
            </Suspense>
          </div>
        </div>
      </header>

      {/* ── Body: sidebar + main ───────────────────────────────────── */}
      <div className={`relative flex flex-1 ${isChatRoom ? "min-h-0 overflow-hidden" : ""}`}>
        {/* Persistent navigation: lg+ only (tablet matches phone tabs + drawer). */}
        <aside
          data-rn-web-chrome=""
          className={`
            hidden lg:block
            lg:sticky lg:top-16
            lg:h-[calc(100vh-4rem)]
            flex-shrink-0 overflow-hidden
            border-r border-border/40 bg-background
            transition-[width] duration-200 ease-in-out
            ${navCollapsed ? "w-16" : "w-64"}
          `}
        >
          <SidebarNavigation collapsed={navCollapsed} />
        </aside>

        {/* Chat: tiny gap under app header, flush bottom — Veer owns scrolling */}
        <main
          id="main-content"
          tabIndex={-1}
          className={
            isChatRoom
              ? "flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden px-1 pt-1 pb-0 focus:outline-none lg:px-1.5"
              : flushStudy
                ? "min-w-0 flex-1 px-0 py-2 pb-tabbar focus:outline-none"
                : "min-w-0 flex-1 px-4 py-5 pb-tabbar focus:outline-none sm:py-6 sm:pb-tabbar lg:px-8 lg:pb-8"
          }
        >
          {!isChatRoom && breadcrumbs && breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumbs" className="mb-4 flex flex-wrap text-sm text-muted-foreground">
              {breadcrumbs.map((crumb, i) => (
                <span key={crumb.href ?? `${crumb.label}-${i}`}>
                  {i > 0 && <span className="mx-2">/</span>}
                  {crumb.href && crumb.href !== "#" ? (
                    <Link href={crumb.href} className="hover:text-foreground">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="hover:text-foreground">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}
          <Suspense
            fallback={
              <div className="flex min-h-[400px] w-full items-center justify-center">
                <div className="flex flex-col items-center gap-2">
                  <div className="h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  <span className="text-xs text-muted-foreground animate-pulse">Loading content...</span>
                </div>
              </div>
            }
          >
            {isChatRoom ? (
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
            ) : (
              <div className="animate-fade-in">{children}</div>
            )}
          </Suspense>
        </main>
      </div>

      {/* Tablet-only site directory footer — phones stay compact (You / settings). */}
      {!isChatRoom ? (
        <div data-rn-web-chrome="" className="hidden md:block lg:hidden pb-tabbar">
          <Footer user={user} />
        </div>
      ) : null}

      {/* Phone + tablet tab bar; hide on chat so Veer sits flush to the bottom */}
      {!isChatRoom && !inNativeApp && <BottomTabBar />}

      {/* Back navigation — chat has its own header controls */}
      {!isChatRoom && !inNativeApp && <BackButton />}

      {!isChatRoom && !inNativeApp && <PlatformGuideWidget />}
      {!isChatRoom && !inNativeApp && <PageAgentOverlay />}
      {!inNativeApp && <AIWidget />}
      {!inNativeApp && <QuickToolsLauncher />}
      <RevisionNoticePopup />
      <EnableNotificationsModal
        open={notifModalOpen}
        onClose={() => setNotifModalOpen(false)}
        onPermissionChange={(p) => setNotifPermissionOverride(p)}
      />
    </div>
  );
}

