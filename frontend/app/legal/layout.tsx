import type { Metadata } from "next";
import Link from "next/link";
import "./legal.css";
import { ConfidentialBlur } from "@/components/platform/confidential-blur";

export const metadata: Metadata = {
  title: "Legal — Ravikisan's Platform",
  description: "Privacy, terms, content attribution and takedown requests for Ravikisan's Platform.",
};

const NAV = [
  { label: "Delete account", href: "/legal/delete-account" },
  { label: "Privacy Policy", href: "/legal/privacy" },
  { label: "Terms of Service", href: "/legal/terms" },
  { label: "Cookie Policy", href: "/legal/cookies" },
  { label: "Purchases & Refunds", href: "/legal/purchases" },
  { label: "Data Safety", href: "/legal/data-safety" },
  { label: "Content Rating", href: "/legal/content-rating" },
  { label: "Attribution", href: "/legal/attribution" },
  { label: "Takedown Requests", href: "/legal/takedown" },
];

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-6 md:py-14"
    >
      <nav className="mb-8 flex flex-wrap gap-2" aria-label="Legal documents">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="inline-flex min-h-11 items-center rounded-full border border-border/60 bg-muted/40 px-4 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/30 hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <article className="legal-prose rounded-2xl border border-border/70 bg-card/90 p-6 shadow-elev-2 md:p-10">
        {children}
      </article>

      <p className="mt-6 text-xs text-muted-foreground">
        <Link href="/" className="inline-flex min-h-11 items-center font-medium underline underline-offset-2 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
          ← Back to home
        </Link>
        <span className="mx-2">·</span>
        Support:{" "}<ConfidentialBlur>ravikisan1814@gmail.com</ConfidentialBlur>
      </p>
    </main>
  );
}
