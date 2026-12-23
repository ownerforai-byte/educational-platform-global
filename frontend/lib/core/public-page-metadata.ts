import type { Metadata } from "next";
import { SITE_OG_IMAGE_URL } from "@/lib/site-assets";
import { MASTER_BRAND_NAME } from "@/lib/core/platform-brand";

/**
 * Reusable metadata pattern for public marketing pages (audit defect 04).
 *
 * The root layout (app/layout.tsx) declares the homepage canonical and
 * og:url ("/"). Nested metadata fields such as openGraph are REPLACED, not
 * merged, when a deeper segment sets them, so every public page must carry
 * the shared Open Graph fields itself. publicPageMetadata does that once:
 *
 *   export const metadata = publicPageMetadata("/about", {
 *     title: "About | Ravikisan's Platform",
 *     description: "...",
 *   });
 *
 * Each page emits its OWN canonical + og:url (resolved against the root
 * layout's metadataBase), so subpages never all collapse onto the homepage
 * canonical (the Search Console "Alternative page with proper canonical
 * tag" trap).
 */
export function publicPageMetadata(
  path: string,
  fields: { title: string; description: string },
): Metadata {
  const canonical = path.startsWith("/") ? path : `/${path}`;
  return {
    title: fields.title,
    description: fields.description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName: MASTER_BRAND_NAME,
      title: fields.title,
      description: fields.description,
      url: canonical,
      locale: "en_US",
      images: [{ url: SITE_OG_IMAGE_URL, width: 1200, height: 630, alt: fields.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: fields.title,
      description: fields.description,
      images: [SITE_OG_IMAGE_URL],
    },
  };
}