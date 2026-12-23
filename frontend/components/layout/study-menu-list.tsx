"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ExternalLink, LockKeyhole, Share2 } from "lucide-react";
import { SOCIAL_LINKS } from "@/lib/core/social-links";
import type { AiSparkUserLike } from "@/features/ai/ai-spark-tiers";
import { ACCESS_LABELS } from "@/lib/core/access-level";
import { NAV_SECTIONS, isSidebarNavItem, navAccent } from "@/lib/core/navigation";
import { STUDY_NAV_ENABLED, activeStudyTab, navigationAccess, studyMenu } from "@/lib/core/study-navigation";
import { useSectionTierOverrides } from "@/lib/hooks/use-section-tiers";
import { isNavItemActive } from "@/lib/nav-active";
import { cn } from "@/lib/utils";

type Group = ReturnType<typeof studyMenu>[number];

interface MenuProps {
  viewer: AiSparkUserLike | null;
  rail?: boolean;
  filter?: string;
  onNavigate?: () => void;
}

/** The rollout switch changes placement only. Both layouts respect live access. */
function legacyMenu(viewer: MenuProps["viewer"], overrides: ReturnType<typeof useSectionTierOverrides>): Group[] {
  return NAV_SECTIONS.filter(({ id }) => ["primary", "tools", "stem"].includes(id))
    .map(({ id, label, icon, items }) => ({
      id, label, icon,
      rows: items.filter(isSidebarNavItem).flatMap((item) => {
        const { visible, tier, locked } = navigationAccess(item.href, viewer, overrides);
        return visible ? [{ item, tier, locked }] : [];
      }),
    }))
    .filter(({ rows }) => rows.length && (viewer || rows.some((row) => !row.locked)));
}

export function StudyMenuList({ viewer, rail = false, filter = "", onNavigate }: MenuProps) {
  const pathname = usePathname();
  const overrides = useSectionTierOverrides();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const sections = STUDY_NAV_ENABLED ? studyMenu(viewer, overrides) : legacyMenu(viewer, overrides);
  const query = filter.trim().toLowerCase();
  const matches = query
    ? sections.map((section) => ({
        ...section,
        rows: section.rows.filter(({ item }) =>
          [section.label, item.label, item.href].some((text) => text.toLowerCase().includes(query))
        ),
      })).filter((section) => section.rows.length)
    : sections;

  // A practice result should select Learn and at most one secondary entry.
  // Use a segment boundary so /ai/community never selects AI Tools.
  const activeTab = STUDY_NAV_ENABLED ? activeStudyTab(pathname) : undefined;
  const closest = sections.flatMap(({ rows }) => rows)
    .reduce((best, { item }) =>
      isNavItemActive(pathname, item.href) && item.href.length > best.length ? item.href : best, "");

  const social = SOCIAL_LINKS.filter(({ label }) => ("follow us " + label).toLowerCase().includes(query));
  if (query && !matches.length && !social.length) {
    return (
      <p role="status" className="px-3 py-4 text-sm text-muted-foreground">
        No destinations match “{filter}”. Try a subject or tool name.
      </p>
    );
  }

  const groups = matches.map(({ id, label, icon: GroupIcon, rows }, index) => {
    const primary = id === "primary";
    const selected = rows.some(({ item }) => item.href === closest);
    const open = primary || !!query || (expanded[id] ?? (!STUDY_NAV_ENABLED || (selected && !rail)));
    const toggleLabel = `${open ? "Collapse" : "Expand"} ${label}`;

    return (
      <div key={id} className={cn(
        "border-b border-border/60",
        primary ? "mb-2 pb-2" : "py-0.5",
      )}>
        {primary || query ? (
          <h2 className={cn("px-3 py-2 text-xs font-semibold text-muted-foreground", (rail || (primary && !query && STUDY_NAV_ENABLED)) && "sr-only")}>
            {label}
          </h2>
        ) : (
          <button
            type="button"
            onClick={() => setExpanded((prev) => ({ ...prev, [id]: !open }))}
            aria-expanded={open}
            aria-label={toggleLabel}
            title={rail ? toggleLabel : undefined}
            className={cn(
              "flex w-full min-h-11 items-center gap-2.5 rounded-xl py-1.5 text-left text-xs font-semibold transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
              rail ? "justify-center" : "px-2",
              selected && "text-primary",
            )}
          >
            <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg", navAccent(index))}>
              <GroupIcon className="h-4 w-4" />
            </span>
            {!rail && (
              <>
                <span className="min-w-0 flex-1">{label}</span>
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
              </>
            )}
          </button>
        )}
        {open && (
          <div className={cn("space-y-0.5", !primary && !rail && "mb-1 ml-3 border-l border-border/60 pl-1")}>
            {rows.map(({ item, locked, tier }) => {
              const Icon = item.icon;
              const active = primary && activeTab ? item.href === activeTab : item.href === closest;
              const required = ACCESS_LABELS[tier];
              const style = cn(
                "flex min-h-11 items-center gap-2.5 rounded-xl text-xs",
                rail ? "justify-center" : "px-2.5 py-2",
                primary ? "font-semibold" : "font-medium",
              );
              const content = (
                <>
                  <Icon className={cn("shrink-0", primary ? "h-[18px] w-[18px]" : "h-4 w-4")} />
                  {!rail && <span className="min-w-0 flex-1 break-words">{item.label}</span>}
                </>
              );

              if (locked) {
                const message = `${item.label} · Requires ${required}`;
                return (
                  <div key={item.href} title={message} aria-label={message} aria-disabled="true"
                    className={cn(style, "text-muted-foreground")}>
                    {content}
                    {!rail && (
                      <span className="flex shrink-0 items-center gap-1 rounded-md bg-muted px-1.5 py-1 text-[10px] font-semibold">
                        <LockKeyhole className="h-3 w-3" />{required}
                      </span>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={rail ? item.label : undefined}
                  aria-label={rail ? item.label : undefined}
                  aria-current={active ? (primary && pathname !== item.href ? "location" : "page") : undefined}
                  onClick={onNavigate}
                  className={cn(style, "transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
                    active ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted/60")}
                >
                  {content}
                  {!rail && item.badge && (
                    <span className={cn("shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold",
                      item.badgeClass ?? "bg-primary/15 text-primary")}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  });

  return (
    <>
      {groups}
      {!!social.length && (
        <details key={query ? "filtered" : "all"} open={!!query} className="group/social text-sm">
          <summary title="Follow us" className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 font-medium text-muted-foreground hover:bg-muted">
            <Share2 size={16} />
            <span className={rail ? "sr-only" : ""}>Follow us</span>
            {!rail && <ChevronDown className="ml-auto size-4 group-open/social:rotate-180" />}
          </summary>
          {social.map(({ id, href, label }) => (
            <a key={id} href={href} title={label} target="_blank" rel="noopener noreferrer" onClick={onNavigate}
              className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-muted-foreground hover:bg-muted hover:text-foreground">
              <span className={rail ? "sr-only" : "mr-auto"}>{label}</span>
              {rail ? <span aria-hidden>{label[0]}</span> : <ExternalLink size={14} />}
            </a>
          ))}
        </details>
      )}
    </>
  );
}
