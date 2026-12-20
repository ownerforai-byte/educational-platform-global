"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth/hooks/use-session";
import { ProfileAvatar } from "@/features/profile/profile-media";
import { ACCESS_LABELS, accessLevelFor } from "@/lib/core/access-level";
import { getMyProfile, getStorage, profilePath, type PublicProfile, type StorageInfo } from "@/lib/api/profile";
import { INFO_NAV, type InfoLink } from "@/features/profile/info-catalog";
import { navigationAccess } from "@/lib/core/study-navigation";
import { useSectionTierOverrides } from "@/lib/hooks/use-section-tiers";
import { cn } from "@/lib/utils";

export function InfoWorkspace({
  children,
  onOpenRecord,
}: {
  children: ReactNode;
  onOpenRecord?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useSession();
  const [media, setMedia] = useState<PublicProfile | null>(null);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/login?next=/profile");
  }, [isLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    void getMyProfile()
      .then((me) => {
        if (alive) setMedia(me.profile);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user]);

  if (isLoading) {
    // Skeleton mirrors the loaded frame (same padding + gaps) so the page
    // does not jump when the session resolves.
    return (
      <div className="mx-auto w-full max-w-6xl space-y-3 px-3 py-4 md:px-6">
        <div className="flex items-center gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-elev-1 sm:p-5">
          <div className="h-14 w-14 animate-pulse rounded-full bg-muted/60" />
          <div className="flex-1 space-y-2">
            <div className="h-2.5 w-12 animate-pulse rounded-full bg-muted/50" />
            <div className="h-4 w-40 max-w-full animate-pulse rounded-full bg-muted/40" />
          </div>
          <div className="hidden h-10 w-28 animate-pulse rounded-lg bg-muted/40 sm:block" />
        </div>
        <div className="h-[60px] animate-pulse rounded-2xl border border-border/70 bg-muted/30" />
        <div className="h-64 animate-pulse rounded-2xl border border-border/70 bg-muted/20" />
      </div>
    );
  }

  if (!user) return null;
  const tier = accessLevelFor(user);
  const displayName =
    media?.fullName || user?.fullName || (user?.email ? user.email.split("@")[0] : "Student");

  return (
    <div className="mx-auto w-full max-w-6xl space-y-3 px-3 py-4 md:px-6">
      <header className="rounded-2xl border border-border/70 bg-card shadow-elev-1">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-center gap-4">
            <ProfileAvatar
              url={media?.avatarUrl}
              name={displayName}
              className="h-14 w-14 shrink-0 rounded-full ring-2 ring-primary/20 ring-offset-2 ring-offset-card"
              textClassName="text-lg"
              priority
            />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">My Space</p>
              <h1 className="mt-0.5 truncate text-xl font-semibold tracking-tight text-card-foreground">
                {displayName}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <p className="min-w-0 truncate text-sm text-muted-foreground">
                  {media?.username ? `@${media.username}` : user?.email || "Sign in to continue"}
                </p>
                <span className="inline-flex shrink-0 items-center rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                  {ACCESS_LABELS[tier]}
                </span>
              </div>
            </div>
          </div>
          {onOpenRecord ? (
            <Button onClick={onOpenRecord} className="h-10 shrink-0 rounded-lg px-4">
              My Profile
              <ChevronRight className="h-4 w-4" aria-hidden />
            </Button>
          ) : media?.username || media?.id ? (
            <Button variant="outline" className="h-10 shrink-0 rounded-lg px-4" asChild>
              <Link href={profilePath(media.username, media.id)}>Public page</Link>
            </Button>
          ) : null}
        </div>
      </header>

      {/* Segmented tab bar — wraps on narrow screens or with large text,
          with the active tab on the primary pill so it reads at a glance. */}
      <nav aria-label="My Space sections" className="overflow-x-auto rounded-2xl border border-border/70 bg-muted/30 p-1.5 shadow-elev-1">
        <ul className="flex min-w-full flex-wrap items-center gap-0.5 sm:gap-1">
          {INFO_NAV.map((tab) => {
            const active = tab.exact ? pathname === tab.href : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
            return (
              <li key={tab.href} className="flex-1">
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl px-1 text-xs font-medium sm:px-4 sm:text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ring-offset-background",
                    active
                      ? "bg-primary text-primary-foreground shadow-elev-1"
                      : "text-muted-foreground hover:bg-card/80 hover:text-foreground",
                  )}
                >
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-elev-1 md:p-6">{children}</div>
    </div>
  );
}

export function InfoLinkGrid({
  title,
  lede,
  links,
}: {
  title: string;
  lede: string;
  links: InfoLink[];
}) {
  const { user } = useSession();
  const overrides = useSectionTierOverrides();
  const rows = links.map((item) => ({ item, access: navigationAccess(item.href, user, overrides) }))
    .filter(({ access }) => access.visible && (access.tier !== "owner" || !access.locked));

  if (!rows.length) return null;

  return (
    <section>
      <header className="mb-4">
        <h2 className="text-xl font-semibold tracking-tight text-card-foreground">{title}</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{lede}</p>
      </header>
      <ul
        // Single column: rows stack one over another, and the hairline
        // boundary never shows an empty corner cell (the old 2/3-column
        // grid left a border-coloured block whenever the link count was odd).
        className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border shadow-elev-1"
      >
        {rows.map(({ item, access }) => {
          const Icon = item.icon;
          if (access.locked) {
            return (
              <li key={item.href} aria-disabled="true" className="flex min-h-14 items-center gap-3.5 bg-card px-4 py-3 text-muted-foreground sm:px-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-muted/40">
                  <Icon className="h-[18px] w-[18px]" aria-hidden />
                </span>
                <span className="min-w-0 flex-1 text-sm font-semibold">{item.title}</span>
                <span className="inline-flex items-center gap-1 text-xs">
                  <LockKeyhole className="h-3.5 w-3.5" aria-hidden />
                  <span className="sr-only">Requires </span>{ACCESS_LABELS[access.tier]}
                </span>
              </li>
            );
          }
          return (
            <li key={item.href} className="bg-card">
              <Link
                href={item.href}
                className="group flex min-h-[56px] items-center gap-3.5 px-4 py-3 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset sm:px-5"
              >
                <span
                  aria-hidden
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-muted/40 text-muted-foreground transition-colors group-hover:border-primary/30 group-hover:bg-primary/10 group-hover:text-primary"
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-card-foreground">{item.title}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{item.detail}</span>
                </span>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-all group-hover:translate-x-0.5 group-hover:text-primary"
                  aria-hidden
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function useInfoMedia(): { media: PublicProfile | null; storage: StorageInfo | null } {
  const { user } = useSession();
  const [media, setMedia] = useState<PublicProfile | null>(null);
  const [storage, setStorage] = useState<StorageInfo | null>(null);
  useEffect(() => {
    if (!user) return;
    let alive = true;
    void getMyProfile()
      .then(async (me) => {
        if (!alive) return;
        setMedia(me.profile);
        if (me.storage) {
          setStorage(me.storage);
          return;
        }
        try {
          const snap = await getStorage();
          if (alive) setStorage(snap);
        } catch {
          if (alive) setStorage(null);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user]);
  return { media, storage };
}
