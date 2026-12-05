import type { Metadata } from "next";
import Link from "next/link";
import { PublicPage } from "@/components/platform/public-page";
import { guides } from "@/lib/platform-content";

export const metadata: Metadata = {
  title: "Study Journal & Guides | Ravikisan's Platform",
  description: "Open, ungated study guides and subject explainers for NEB Class 11 and 12 students — study routines, past-paper practice, and responsible learning with Veer.",
  alternates: { canonical: "/blog" },
};
export default function BlogPage() {
  return <PublicPage current="/blog" eyebrow="The study journal" title="Better habits. More deliberate practice." intro="Open reading for the work between lessons: planning your week, learning from mistakes, understanding key Class 11 and 12 concepts, and using AI without handing over the thinking. Every article here is public — no account or sparks needed.">
    <section aria-labelledby="guides-title"><h2 id="guides-title" className="mb-6 text-2xl font-bold tracking-tight">All guides &amp; explainers</h2><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{guides.map((guide) => <article key={guide.slug} className="flex flex-col rounded-2xl border border-border/70 bg-card p-6 shadow-elev-2 transition-all duration-200 hover:border-primary/25 hover:shadow-elev-3 motion-safe:hover:-translate-y-1"><p className="inline-flex w-fit items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-primary">{guide.category}</p><h3 className="mt-4 text-xl font-bold leading-8 tracking-tight"><Link href={`/blog/${guide.slug}`} className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring hover:text-primary">{guide.title}</Link></h3><p className="mb-4 mt-3 flex-1 text-sm leading-7 text-muted-foreground">{guide.summary}</p><p className="mb-5 text-xs leading-relaxed text-muted-foreground/80">{guide.description}</p><Link href={`/blog/${guide.slug}`} className="inline-flex min-h-11 items-center gap-1.5 rounded font-semibold text-primary underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Read: ${guide.title}`}>Read the full guide <span aria-hidden="true">→</span></Link></article>)}</div></section>
    <p className="rounded-2xl border border-border/70 bg-muted/30 p-5 text-sm leading-7 text-muted-foreground">These are independent platform study guides, not official examination notices or NEB course material. No publication cadence or new examination announcement is implied. For exam information, use the <Link href="/neb-updates" className="text-primary underline">NEB Updates verification guide</Link> and the original authority notice.</p>
  </PublicPage>;
}