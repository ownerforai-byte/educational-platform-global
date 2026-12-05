import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { PublicNav } from "./public-nav";
import { CANONICAL_SITE_URL } from "@/lib/site-url";
import { platformLinks } from "@/lib/core/platform-links";
import { JsonLd } from "./json-ld";

const PUBLIC_SITE = CANONICAL_SITE_URL.replace(/\/+$/, "");

export { platformLinks };

export function Action({ href, children, secondary = false }: {
  href: string; children: ReactNode; secondary?: boolean;
}) {
  return <Link href={href} className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:hover:-translate-y-0.5 ${secondary ? "border border-border bg-card text-foreground shadow-elev-1 hover:border-primary/40 hover:text-primary hover:shadow-elev-3" : "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/30"}`}>
    {children}<ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
  </Link>;
}

export function Panel({ title, children, eyebrow }: {
  title: string; children: ReactNode; eyebrow?: string;
}) {
  return <section className="relative overflow-hidden rounded-2xl border border-border/70 bg-card p-6 shadow-elev-2 sm:p-8">
    <span aria-hidden="true" className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent" />
    {eyebrow && <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" />
      {eyebrow}
    </p>}
    <h2 className="text-xl font-bold tracking-tight text-foreground">{title}</h2>
    <div className="mt-4 space-y-4 text-sm leading-7 text-muted-foreground">{children}</div>
  </section>;
}

export function PublicPage({ current, eyebrow, title, intro, children, smallHeader = false }: {
  current: string; eyebrow: string; title: string; intro: string; children: ReactNode;
  /** Opt-in smaller hero heading (used by /what-it-has). Other pages keep the default size. */
  smallHeader?: boolean;
}) {
  const currentLabel = platformLinks.find(([, href]) => href === current)?.[0] ?? "Information";
  const pageUrl = `${PUBLIC_SITE}${current}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${PUBLIC_SITE}/#organization`,
        name: "Ravikisan's Platform",
        url: PUBLIC_SITE,
        description: "An independent, syllabus-first study companion for NEB (+2) Class 11 and 12 students in Nepal.",
      },
      {
        "@type": "WebSite",
        "@id": `${PUBLIC_SITE}/#website`,
        url: PUBLIC_SITE,
        name: "Ravikisan's Platform",
        inLanguage: "en",
        publisher: { "@id": `${PUBLIC_SITE}/#organization` },
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: title,
        description: intro,
        isAccessibleForFree: true,
        isPartOf: { "@id": `${PUBLIC_SITE}/#website` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${PUBLIC_SITE}/` },
          { "@type": "ListItem", position: 2, name: currentLabel, item: pageUrl },
        ],
      },
    ],
  };
  return <div className="relative flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
    <JsonLd data={structuredData} />
    <a href="#platform-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-primary-foreground">Skip to content</a>
    <header data-rn-web-chrome="" className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/home" className="group flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
          <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/20 ring-1 ring-white/10">
            <BookOpen className="h-4 w-4" />
          </span>
          <span className="min-w-0 truncate text-sm font-bold leading-tight">Ravikisan&apos;s Platform<span className="block truncate text-[11px] font-normal text-muted-foreground">NEB Class 11 &amp; 12 · Nepal</span></span>
        </Link>
        <nav aria-label="Platform information" className="hidden items-center gap-1 md:flex">
          {platformLinks.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              aria-current={current === href ? "page" : undefined}
              className={`inline-flex h-9 items-center whitespace-nowrap rounded-lg px-2.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${current === href ? "bg-primary/10 font-semibold text-primary" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"}`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5">
          <Link href="/signup" className="inline-flex h-9 items-center rounded-lg bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground shadow-sm shadow-primary/25 transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">Create an account</Link>
          <PublicNav current={current} />
        </div>
      </div>
    </header>
    <main id="platform-content" className="relative mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      {/* Soft light bloom behind the hero — the platform&apos;s entrance signature */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-20 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-primary/10 blur-[110px]" />
      <div className="relative mb-10 overflow-hidden rounded-3xl border border-border/80 bg-gradient-to-br from-primary/[0.08] via-card to-card shadow-sm sm:mb-12">
        <div aria-hidden="true" className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500" />
        <div className="p-6 motion-safe:animate-fade-in sm:p-10">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" />
            {eyebrow}
          </p>
          <h1 className={`mt-5 max-w-3xl font-extrabold leading-[1.15] tracking-tight text-foreground ${smallHeader ? "text-2xl sm:text-3xl lg:text-4xl" : "text-3xl sm:text-4xl lg:text-5xl"}`}>{title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">{intro}</p>
        </div>
      </div>
      <div className="relative space-y-8">{children}</div>
    </main>
    <div data-rn-web-chrome=""><Footer /></div>
  </div>;
}