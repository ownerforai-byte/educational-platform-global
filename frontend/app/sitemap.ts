import type { MetadataRoute } from "next";
import { PLATFORM_SITE_URL } from "@/lib/ai/prompts";
import { guides } from "@/lib/platform-content";

/**
 * /sitemap.xml — the machine-readable map of everything a crawler should
 * index. The human page (/sitemap-page) and the route registry (/site-index)
 * already exist; this is the artifact robots.ts points crawlers at.
 *
 * Only pages that render indexable content for a signed-out crawler belong
 * here. The class-11/12 study corpus is deliberately NOT listed: it sits
 * behind the tier gate, so signed-out crawlers get the paywall shell and
 * `proxy.ts` marks it `noindex, follow` (see TIER_GATED_SPACES). Listing it made
 * Google report the sitemap as failed ("Submitted URL marked noindex").
 * Re-add the corpus loop when the gate opens that content to guests.
 */

const BASE = (PLATFORM_SITE_URL || "").replace(/\/+$/, "");

/**
 * Marketing / hub routes worth indexing.
 *
 * Only pages that actually render indexable content for a signed-out crawler
 * may be listed: a sitemap entry that redirects (e.g. /home → / for guests) or
 * is tier-gated (noindex) is reported as a validation failure by Google.
 */
const HUB_ROUTES: Array<{ path: string; priority: number }> = [
  { path: "/", priority: 1 },
  { path: "/home", priority: 0.9 },
  { path: "/how-it-works", priority: 0.8 },
  { path: "/what-it-has", priority: 0.8 },
  { path: "/features", priority: 0.8 },
  { path: "/about", priority: 0.7 },
  { path: "/exams", priority: 0.8 },
  { path: "/exams/neb", priority: 0.8 },
  { path: "/exams/cee", priority: 0.8 },
  { path: "/exams/cee/biology", priority: 0.7 },
  { path: "/exams/cee/chemistry", priority: 0.7 },
  { path: "/exams/cee/physics", priority: 0.7 },
  { path: "/exams/ioe", priority: 0.8 },
  { path: "/exams/ioe/mathematics", priority: 0.7 },
  { path: "/exams/ioe/physics", priority: 0.7 },
  { path: "/exams/ioe/english", priority: 0.7 },
  { path: "/blog", priority: 0.6 },
  { path: "/official-sources", priority: 0.6 },
  { path: "/neb-updates", priority: 0.6 },
  { path: "/parents", priority: 0.6 },
  { path: "/teachers", priority: 0.6 },
  { path: "/school", priority: 0.6 },
  { path: "/help", priority: 0.5 },
  { path: "/contact", priority: 0.5 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const hubs: MetadataRoute.Sitemap = HUB_ROUTES.map(({ path, priority }) => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority,
  }));

  // Every public journal article, so answer engines can discover the full
  // citable corpus from sitemap.xml — not just the /blog index.
  const articles: MetadataRoute.Sitemap = guides.map((guide) => ({
    url: `${BASE}/blog/${guide.slug}`,
    lastModified: new Date(guide.updated),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...hubs, ...articles];
}
