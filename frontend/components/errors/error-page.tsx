"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  CircleAlert,
  Clock,
  CloudOff,
  GraduationCap,
  Hourglass,
  LifeBuoy,
  LockKeyhole,
  LogIn,
  Mail,
  SearchX,
  ServerCrash,
  ShieldAlert,
  Sparkles,
  TimerReset,
  Unplug,
  WifiOff,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PLATFORM_DISPLAY_NAME } from "@/lib/core/platform-brand";
import { useOnlineStatus } from "@/lib/hooks/use-online-status";
import {
  ERROR_PAGE_ACTION_HREFS,
  ERROR_PAGE_REGISTRY,
  errorQuickLinksForVariant,
  resolveErrorPageVariant,
  type ErrorPageAction,
  type ErrorPageIcon,
  type ErrorPageTreatment,
  type ErrorPageVariant,
} from "@/lib/errors/error-page";
import { cn } from "@/lib/utils";

const ICONS: Record<ErrorPageIcon, LucideIcon> = {
  alert: CircleAlert,
  lock: LockKeyhole,
  shield: ShieldAlert,
  search: SearchX,
  clock: Clock,
  "rate-limit": TimerReset,
  server: ServerCrash,
  gateway: Unplug,
  maintenance: Wrench,
  hourglass: Hourglass,
  network: WifiOff,
  offline: CloudOff,
};

/** Leading icon per quick-link destination — native list-row styling. */
const QUICK_LINK_ICONS: Record<string, LucideIcon> = {
  "/help": LifeBuoy,
  "/contact": Mail,
  "/home": GraduationCap,
  "/plans": Sparkles,
  "/login": LogIn,
  "/status": Activity,
};

const TREATMENTS: Record<
  ErrorPageTreatment,
  {
    stripe: string;
    glow: string;
    icon: string;
    ring: string;
  }
> = {
  amber: {
    stripe: "from-amber-400 via-amber-500 to-orange-500",
    glow: "bg-amber-500/25",
    icon: "bg-amber-500/15 text-amber-800 dark:text-amber-200",
    ring: "ring-amber-500/25",
  },
  indigo: {
    stripe: "from-indigo-400 via-indigo-500 to-violet-500",
    glow: "bg-indigo-500/25",
    icon: "bg-indigo-500/15 text-indigo-800 dark:text-indigo-200",
    ring: "ring-indigo-500/25",
  },
  rose: {
    stripe: "from-rose-400 via-rose-500 to-pink-500",
    glow: "bg-rose-500/25",
    icon: "bg-rose-500/15 text-rose-800 dark:text-rose-200",
    ring: "ring-rose-500/25",
  },
  violet: {
    stripe: "from-violet-400 via-violet-500 to-purple-500",
    glow: "bg-violet-500/25",
    icon: "bg-violet-500/15 text-violet-800 dark:text-violet-200",
    ring: "ring-violet-500/25",
  },
  orange: {
    stripe: "from-orange-400 via-orange-500 to-amber-500",
    glow: "bg-orange-500/25",
    icon: "bg-orange-500/15 text-orange-800 dark:text-orange-200",
    ring: "ring-orange-500/25",
  },
  yellow: {
    stripe: "from-yellow-400 via-yellow-500 to-amber-400",
    glow: "bg-yellow-500/25",
    icon: "bg-yellow-500/15 text-yellow-900 dark:text-yellow-100",
    ring: "ring-yellow-500/25",
  },
  red: {
    stripe: "from-red-400 via-red-500 to-rose-600",
    glow: "bg-red-500/25",
    icon: "bg-red-500/15 text-red-800 dark:text-red-200",
    ring: "ring-red-500/25",
  },
  cyan: {
    stripe: "from-cyan-400 via-cyan-500 to-sky-500",
    glow: "bg-cyan-500/25",
    icon: "bg-cyan-500/15 text-cyan-900 dark:text-cyan-100",
    ring: "ring-cyan-500/25",
  },
  teal: {
    stripe: "from-teal-400 via-teal-500 to-emerald-500",
    glow: "bg-teal-500/25",
    icon: "bg-teal-500/15 text-teal-900 dark:text-teal-100",
    ring: "ring-teal-500/25",
  },
  blue: {
    stripe: "from-blue-400 via-blue-500 to-indigo-500",
    glow: "bg-blue-500/25",
    icon: "bg-blue-500/15 text-blue-900 dark:text-blue-100",
    ring: "ring-blue-500/25",
  },
  sky: {
    stripe: "from-sky-400 via-sky-500 to-cyan-500",
    glow: "bg-sky-500/25",
    icon: "bg-sky-500/15 text-sky-900 dark:text-sky-100",
    ring: "ring-sky-500/25",
  },
  slate: {
    stripe: "from-slate-400 via-slate-500 to-zinc-500",
    glow: "bg-slate-500/20",
    icon: "bg-slate-500/15 text-slate-800 dark:text-slate-200",
    ring: "ring-slate-500/25",
  },
};

export interface ErrorPageProps {
  /** Direct static page variant, or the fallback when no error is supplied. */
  variant?: ErrorPageVariant;
  error?: unknown;
  /** In-place boundary recovery. Static pages reload when this is omitted. */
  reset?: () => void;
  /** Fits inside the app shell instead of filling the viewport. */
  compact?: boolean;
}

/**
 * THE ERROR SCREEN — designed like a native app error state (owner 2026-11-26:
 * "design its error pages properly like a native app and insert their working
 * and professional links").
 *
 * One centered column, like a phone screen: connectivity chip, a large tinted
 * icon tile, one short title, one short instruction, full-width pill actions
 * stacked the way native apps stack them, and the quick links as tappable
 * list rows with leading icons and chevrons. Every link resolves to a real
 * route (see ERROR_PAGE_ACTION_HREFS / ERROR_QUICK_LINKS in lib/errors).
 */
export function ErrorPage({
  variant = "500",
  error,
  reset,
  compact = false,
}: ErrorPageProps) {
  const isOnline = useOnlineStatus();
  const [dismissed, setDismissed] = useState(false);
  const wasOfflineRef = useRef(!isOnline);
  const resolvedVariant = resolveErrorPageVariant(error, { isOnline, fallback: variant });
  const definition = ERROR_PAGE_REGISTRY[resolvedVariant];
  const treatment = TREATMENTS[definition.treatment];
  const Icon = ICONS[definition.icon];
  const titleId = useId();
  const quickLinks = errorQuickLinksForVariant(resolvedVariant);

  // Auto-dismiss / recover once connectivity returns after an offline/network period.
  useEffect(() => {
    const wasOffline = wasOfflineRef.current;
    wasOfflineRef.current = !isOnline;
    if (!wasOffline || !isOnline) return;
    if (reset && (resolvedVariant === "network" || resolvedVariant === "offline" || variant === "network" || variant === "offline")) {
      reset();
    } else if (!reset && variant === "offline" && typeof window !== "undefined") {
      window.location.reload();
    }
  }, [isOnline, reset, resolvedVariant, variant]);

  if (dismissed) return null;

  const retry = () => {
    if (reset) reset();
    else window.location.reload();
  };
  const dismiss = () => {
    if (reset) reset();
    else setDismissed(true);
  };
  const goBack = () => {
    if (window.history.length > 1) window.history.back();
    else window.location.assign(ERROR_PAGE_ACTION_HREFS.home);
  };

  const actionButton = (
    action: ErrorPageAction,
    label: string,
    secondary = false,
  ) => {
    const key = `${action}-${secondary ? "secondary" : "primary"}`;
    const buttonVariant = secondary ? "outline" : "default";
    const buttonClass = cn(
      "h-11 w-full rounded-full text-sm font-bold",
      secondary && "border-2",
    );

    if (action === "home" || action === "login" || action === "plans") {
      const href = ERROR_PAGE_ACTION_HREFS[action];
      return (
        <Button key={key} asChild variant={buttonVariant} className={buttonClass}>
          <Link href={href}>{label}</Link>
        </Button>
      );
    }

    return (
      <Button
        key={key}
        type="button"
        variant={buttonVariant}
        className={buttonClass}
        onClick={action === "back" ? goBack : retry}
      >
        {label}
      </Button>
    );
  };

  return (
    <div
      id={compact ? undefined : "main-content"}
      tabIndex={compact ? undefined : -1}
      role="alert"
      aria-labelledby={titleId}
      data-error-variant={resolvedVariant}
      data-connectivity={isOnline ? "online" : "offline"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm motion-safe:animate-fade-in"
    >
      <div className="relative flex w-full max-w-sm flex-col items-center overflow-hidden rounded-3xl border border-border/80 bg-card/95 p-6 text-center shadow-2xl backdrop-blur-xl">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss"
          className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Connectivity chip — the native status pill */}
        <span
          role="status"
          aria-live="polite"
          className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-muted/50 px-3 py-1 text-xs font-semibold text-muted-foreground"
        >
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              isOnline ? "bg-emerald-500" : "bg-slate-400",
            )}
            aria-hidden="true"
          />
          {isOnline
            ? resolvedVariant === "offline"
              ? "Connection restored"
              : "Online"
            : "Offline"}
        </span>

        {/* Icon tile — compact app popup style */}
        <div
          className={cn(
            "mt-4 flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm ring-1 ring-inset ring-border/50",
            treatment.icon,
          )}
        >
          <Icon className="h-8 w-8" strokeWidth={1.7} aria-hidden="true" />
        </div>

        {/* Code chip + title + one-line instruction */}
        <span className="mt-4 inline-flex rounded-full border border-border/70 bg-muted/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          {PLATFORM_DISPLAY_NAME} · {definition.displayCode}
        </span>
        <h1
          id={titleId}
          className="mt-2.5 text-lg font-bold tracking-tight text-foreground"
        >
          {definition.title}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {definition.hint}
        </p>

        {/* Actions — stacked full-width pills, native popup order */}
        <div className="mt-5 flex w-full flex-col items-center gap-2.5">
          {actionButton(definition.primaryAction, definition.primaryLabel)}
          {definition.secondaryAction && definition.secondaryLabel
            ? actionButton(definition.secondaryAction, definition.secondaryLabel, true)
            : null}
        </div>

        {/* Compact inline links for 404 only */}
        {resolvedVariant === "404" ? (
          <nav aria-label="Helpful links" className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-muted-foreground">
            {quickLinks.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-foreground hover:underline">
                {link.label}
              </Link>
            ))}
          </nav>
        ) : null}
      </div>
    </div>
  );
}
