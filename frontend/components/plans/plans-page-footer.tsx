import Link from "next/link";
import { Lock } from "lucide-react";
// LEGAL_LINKS comes from lib/core, NOT from the footer: footer.tsx is a
// "use client" module and a server component importing a value from it gets
// a client-reference stub, not the array (SSR crash).
import { LEGAL_LINKS } from "@/lib/core/legal-links";
import { platformLinks } from "@/components/platform/public-page";
import { IndependenceDisclaimer } from "@/components/platform/independence-disclaimer";
import { DEPLOY_VERSION } from "@/lib/deploy-version";

/**
 * Schools / teachers / parents — hidden under the sealed "Further" group and
 * removed from Platform information (owner request).
 */
const FURTHER_LINKS: ReadonlyArray<readonly [string, string]> = [
  ["For Schools", "/school"],
  ["For Teachers", "/teachers"],
  ["For Parents", "/parents"],
];
const FURTHER_HREFS = new Set(FURTHER_LINKS.map(([, href]) => href));

/** Guest-visible info destinations — same set as public platform pages. */
const INFO_LINKS: ReadonlyArray<readonly [string, string]> = [
  ...platformLinks,
  ["Features", "/features"],
];
const PLANS_INFO_LINKS: ReadonlyArray<readonly [string, string]> = INFO_LINKS.filter(
  ([, href]) => !FURTHER_HREFS.has(href),
);

/**
 * Public legal & info footer for /plans — every link is guest-accessible
 * (no tier gating). Legal URLs stay in sync with LEGAL_LINKS in footer.tsx.
 */
export function PlansPageFooter() {
  return (
    <footer
      className="mt-4 space-y-6 border-t border-border/70 pt-8"
      aria-labelledby="plans-footer-heading"
    >
      <h2 id="plans-footer-heading" className="sr-only">
        Policies and platform information
      </h2>

      <IndependenceDisclaimer variant="compact" className="border-amber-500/40" />

      <div className="grid gap-8 rounded-2xl border border-border/70 bg-card p-6 shadow-elev-1 sm:grid-cols-3">
        <nav aria-label="LEGALITY and policies">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            LEGALITY &amp; policies
          </h3>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
            {LEGAL_LINKS.map(([label, href]) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-flex min-h-11 items-center text-xs font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Platform information">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Platform information
          </h3>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
            {PLANS_INFO_LINKS.map(([label, href]) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-flex min-h-11 items-center text-xs font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Further — hidden. Schools, teachers and parents live here (removed
            from Platform information) as links, sealed behind a Confidential
            overlay so they stay hidden until the destinations go public. */}
        <nav aria-label="Further">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Further
          </h3>
          <div className="relative mt-3">
            <ul className="flex flex-wrap gap-x-5 gap-y-1" aria-hidden="true">
              {FURTHER_LINKS.map(([label, href]) => (
                <li key={href}>
                  <Link
                    href={href}
                    tabIndex={-1}
                    className="inline-flex min-h-8 items-center gap-1.5 text-xs text-muted-foreground/60 blur-[3px] select-none"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            {/* Confidential overlay — the section is locked. */}
            <div className="absolute inset-0 flex items-center justify-start">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-muted-foreground shadow-elev-1">
                <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                Not Good
              </span>
            </div>
            <span className="sr-only">Further — Not Good. For schools, teachers, and parents.</span>
          </div>
        </nav>
      </div>

      <div className="space-y-2 rounded-2xl border border-border/60 bg-muted/30 px-5 py-4 text-center text-[11px] leading-relaxed text-muted-foreground">
        <p>
          Create your account and sign in to open your study home.
        </p>
        <p suppressHydrationWarning>
          &copy; {new Date().getFullYear()} Ravikisan&apos;s Platform · v{DEPLOY_VERSION}
        </p>
      </div>
    </footer>
  );
}
