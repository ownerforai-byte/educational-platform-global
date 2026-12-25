import type { AiSparkUserLike } from "@/features/ai/ai-spark-tiers";
import { isOwnerAccount } from "@/lib/owner";
import { ACCESS_RANK, accessLevelFor, hasLevel, type AccessLevel } from "./access-level";
import { APP_TABS, NAV_SECTIONS, navMinLevel, type NavIcon, type NavItem } from "./navigation";
import { minTierForHref, type SectionTierOverrides } from "./sections";

export const STUDY_NAV_ENABLED = process.env.NEXT_PUBLIC_STUDY_NAV !== "0";

type Viewer = AiSparkUserLike | null | undefined;
type Overrides = SectionTierOverrides | null | undefined;
type Tab = (typeof APP_TABS)[number]["href"];
type Group = { id: string; label: string; parent?: Tab; roots: string[] };

// Reference route families. Labels, icons and permissions stay in the registry.
// A descendant inherits the nearest parent, including the separate Community feed under /ai.
const groups: Group[] = [
  { id: "planning", label: "Plan & progress", parent: "/home", roots: [
    "/home", "/dashboard", "/onboarding", "/goals", "/planner", "/study-plan", "/schedule", "/exam-countdown",
    "/progress", "/analytics", "/report-card", "/streaks", "/achievements", "/certificates", "/leaderboard",
  ] },
  { id: "curriculum", label: "Curriculum", parent: "/subjects", roots: [
    "/subjects", "/levels", "/syllabus", "/notes", "/lessons",
    ...Array.from({ length: 7 }, (_, i) => `/class-${i + 6}-notes`),
  ] },
  { id: "practice", label: "Practice & review", parent: "/subjects", roots: [
    "/practice", "/quiz", "/ai-quiz", "/revision", "/srs", "/pyqs",
  ] },
  { id: "exams", label: "Exams & careers", parent: "/subjects", roots: [
    "/exams", "/mock-exams", "/cee-entrance", "/ioe-entrance", "/loksewa",
  ] },
  { id: "stem", label: "Labs & visuals", parent: "/subjects", roots: [
    "/lab", "/practical", "/periodic-table", "/ad-p-table", "/graphs", "/science-graph-bank", "/mindmap", "/mind-studio",
  ] },
  { id: "extended", label: "Library", parent: "/subjects", roots: [
    "/legend", "/formulas", "/theorems", "/derivations", "/resources", "/pdfs", "/knowledge", "/world-knowledge",
  ] },
  { id: "tools", label: "Veer tools", parent: "/ai", roots: ["/ai", "/chat", "/ask"] },
  { id: "community", label: "Spaces & people", parent: "/ai/community", roots: ["/ai/community", "/community", "/users"] },
  { id: "account", label: "Library & account", parent: "/profile", roots: [
    "/my-notes", "/journal", "/bookmarks", "/downloads", "/profile", "/settings", "/credits", "/billing", "/referrals",
  ] },
  { id: "support", label: "Search & support", roots: [
    "/search", "/site-index", "/notifications", "/notice", "/announcements", "/changelog", "/feedback", "/status", "/help", "/contact",
  ] },
  { id: "public", label: "About & info", roots: [] },
  { id: "owner", label: "Owner", roots: [] },
];

const families = new Map(groups.flatMap(group => group.roots.map(root => [root, group] as const)));
const destinations = new Map(NAV_SECTIONS.flatMap(section => section.items.map(item => {
  const family = families.get(item.href) ?? families.get("/" + item.href.split("/")[1]);
  const group = family ?? groups.find(g => g.id === section.id && (g.id === "public" || g.id === "owner"));
  return [item.href, { item, section, group }] as const;
})));

function destination(href: string) {
  let path = href.split(/[?#]/, 1)[0];
  while (path) {
    const entry = destinations.get(path);
    if (entry) return entry;
    path = path.slice(0, Math.max(0, path.lastIndexOf("/")));
  }
}

/** Serializable rows for coverage and cross-client parity checks. */
export const studyDestinations = Array.from(destinations.values(), ({ item, group, section }) => ({
  id: item.href,
  label: item.label,
  group: group?.id,
  tab: group?.parent,
  tier: section.ownerOnly || item.ownerOnly ? "owner" : minTierForHref(item.href, navMinLevel(item, section)),
  hideWhenLocked: !!item.hideWhenLocked,
}));

export function activeStudyTab(pathname: string): Tab | undefined {
  if (/^\/(results|topics|tags|class-11|class-12)(\/|$)/.test(pathname)) return "/subjects";
  if (pathname === "/messages") return "/ai/community";
  return destination(pathname)?.group?.parent;
}

/** Presentation only. Pages and APIs remain responsible for enforcing access. */
export function navigationAccess(href: string, user: Viewer, overrides?: Overrides) {
  const entry = destination(href);
  if (!entry) return { visible: false, locked: true, tier: "owner" as const };
  const { section, item } = entry;
  const ownerOnly = section.ownerOnly || item.ownerOnly;
  const tier = ownerOnly ? "owner" : minTierForHref(href.split("#")[0], navMinLevel(item, section), overrides);
  const locked = item.href === "/changelog"
    ? ACCESS_RANK[accessLevelFor(user)] < ACCESS_RANK.plus
    : !hasLevel(user, tier);
  const visible = (!ownerOnly || isOwnerAccount(user)) && (!item.hideWhenLocked || !locked)
    && (section.id !== "account" || !!user);
  return { visible, locked, tier };
}

type MenuGroup = {
  id: string;
  label: string;
  icon: NavIcon;
  rows: Array<{ item: NavItem; tier: AccessLevel; locked: boolean }>;
};

const tabs = new Map<string, (typeof APP_TABS)[number]>(APP_TABS.map(tab => [tab.href, tab]));
const menus = [
  { id: "primary", label: "Main", items: APP_TABS.map(tab => ({
    ...destinations.get(tab.href)!.item, label: tab.label, icon: tab.icon,
  })) },
  ...groups.map(group => ({
    ...group,
    items: Array.from(destinations.values())
      .filter(entry => entry.group === group && !tabs.has(entry.item.href))
      .map(entry => entry.item)
      // Subject and theory pages stay in the class browser and site index.
      .filter(item => !/^\/class-\d+-notes\//.test(item.href))
      .sort((a, b) => group.roots.indexOf(destinationRoot(a.href)) - group.roots.indexOf(destinationRoot(b.href))),
  })),
];

function destinationRoot(href: string) {
  return families.has(href) ? href : "/" + href.split("/")[1];
}

export function studyMenu(user: Viewer, overrides?: Overrides): MenuGroup[] {
  return menus.flatMap(({ id, label, items }) => {
    const rows = items.flatMap(item => {
      const { visible, tier, locked } = navigationAccess(item.href, user, overrides);
      return visible && (user || !locked) ? [{ item, tier, locked }] : [];
    });
    return rows.length ? [{ id, label, icon: rows[0].item.icon, rows }] : [];
  });
}
