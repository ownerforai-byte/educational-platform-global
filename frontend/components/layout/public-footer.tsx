import Link from "next/link";
import { ArrowRight, Facebook, Globe, Instagram, Leaf, LogIn, Send } from "lucide-react";
import { LEGAL_LINKS } from "@/lib/core/legal-links";
import { NAV_SECTIONS, navMinLevel } from "@/lib/core/navigation";
import {
  PLATFORM_DISPLAY_NAME,
  PLATFORM_TAGLINE,
} from "@/lib/core/platform-brand";
import { SOCIAL_LINKS } from "@/lib/core/social-links";

/**
 * The one public footer: the NEB Study Platform footer, reused by the CEE
 * Portal and IOE Portal so every public page ends identically. `exam` adds the
 * per-portal non-affiliation line for that examination authority.
 */

const legalHrefs = new Set(LEGAL_LINKS.map(([, href]) => href));
const hiddenNavHrefs = new Set(["/school", "/teachers"]);

/** Social brand glyphs; TikTok has no lucide icon so it falls back to Globe. */
const SOCIAL_ICONS: Record<string, typeof Globe> = {
  facebook: Facebook,
  instagram: Instagram,
  telegram: Send,
};

const publicGroups = NAV_SECTIONS.flatMap((section) => {
  const items = section.items.filter(
    (item) =>
      !section.ownerOnly &&
      !item.ownerOnly &&
      navMinLevel(item, section) === "guest" &&
      !legalHrefs.has(item.href) &&
      !hiddenNavHrefs.has(item.href),
  );
  return items.length ? [{ label: section.label, items }] : [];
});

const footerGroups = publicGroups.flatMap((group) => {
  const items = group.items.filter((item) => item.href !== "/plans");
  return items.length ? [{ ...group, items }] : [];
});

export function PublicBrand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label={`${PLATFORM_DISPLAY_NAME} home`}
      className="group inline-flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <span
        aria-hidden="true"
        className={`${compact ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-lg"} flex shrink-0 items-center justify-center bg-emerald-600 text-white`}
      >
        <Leaf className={compact ? "h-4 w-4" : "h-5 w-5"} />
      </span>
      <span className={compact ? "text-sm font-extrabold tracking-tight" : "text-base font-extrabold tracking-tight"}>
        {PLATFORM_DISPLAY_NAME}
        {!compact && (
          <span className="mt-0.5 block text-[11px] font-medium tracking-normal text-muted-foreground">
            {PLATFORM_TAGLINE}
          </span>
        )}
      </span>
    </Link>
  );
}

export function PublicFooter({
  exam,
  examBlurb,
  links,
}: {
  /** e.g. "CEE" - adds that authority to the non-affiliation note. */
  exam?: string;
  /** Optional one-line description of the exam preparation under the brand. */
  examBlurb?: string;
  /**
   * Landing-page mode: render exactly these two platform links (the other two
   * of NEB Study Platform / CEE Portal / IOE Portal) instead of the full site
   * directory.
   */
  links?: Array<{ label: string; href: string }>;
}) {
  return (
    <footer className="border-t border-border bg-muted/20">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_2fr]">
          <div>
            <PublicBrand />
            <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">
              {examBlurb ??
                "An independent, syllabus-first study companion for NEB Class 11 and 12 students in Nepal."}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/signup" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">
                Create account <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/login" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-bold text-foreground transition hover:border-primary hover:text-primary">
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign in
              </Link>
            </div>

            {/* Identify us on our social accounts. */}
            <div className="mt-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-foreground">Find us on</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {SOCIAL_LINKS.map((social) => {
                  const Icon = SOCIAL_ICONS[social.id] ?? Globe;
                  return (
                    <a
                      key={social.id}
                      href={social.href}
                      target="_blank"
                      rel="me noopener noreferrer"
                      aria-label={`${PLATFORM_DISPLAY_NAME} on ${social.label}`}
                      title={social.label}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
          {links ? (
            <nav aria-label="Platform links" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
              {links.map((link) => (
                <div key={link.href}>
                  <Link href={link.href} className="inline-flex min-h-8 items-center text-sm font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {link.label}
                  </Link>
                </div>
              ))}
            </nav>
          ) : (
          <nav aria-label="Public site directory" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
            {footerGroups.map((group) => (
              <div key={group.label}>
                <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-foreground">{group.label}</h2>
                <ul className="mt-3 space-y-1">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="inline-flex min-h-8 items-center text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          )}
        </div>
        <div className="mt-10 border-t border-border/80 pt-6">
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-3">
            {LEGAL_LINKS.map(([label, href]) => (
              <Link key={href} href={href} className="inline-flex min-h-8 items-center text-xs font-semibold text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-5 flex flex-col gap-2 text-xs text-muted-foreground">
            <p>Independent platform · Not affiliated with NEB or the Government of Nepal{exam ? ` or the ${exam} examination authority` : ""}.</p>
            <p suppressHydrationWarning>© {new Date().getFullYear()} {PLATFORM_DISPLAY_NAME} · {PLATFORM_TAGLINE}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
