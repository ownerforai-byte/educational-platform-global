import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PublicPage } from "@/components/platform/public-page";
import { JsonLd } from "@/components/platform/json-ld";
import { guides } from "@/lib/platform-content";
import { MathMarkdown } from "@/components/content/math-markdown";
import { CANONICAL_SITE_URL } from "@/lib/site-url";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return guides.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = guides.find(item => item.slug === slug);
  if (!guide) return { title: "Guide not found", robots: { index: false } };
  return {
    title: `${guide.title} | Ravikisan's Platform`,
    description: guide.description,
    keywords: guide.tags,
    alternates: { canonical: `/blog/${guide.slug}` },
    openGraph: {
      type: "article",
      title: guide.title,
      description: guide.description,
      url: `/blog/${guide.slug}`,
      siteName: "Ravikisan's Platform",
      publishedTime: guide.updated,
      modifiedTime: guide.updated,
    },
  };
}
export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = guides.find(item => item.slug === slug);
  if (!guide) notFound();
  const base = CANONICAL_SITE_URL.replace(/\/+$/, "");
  const url = `${base}/blog/${guide.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: guide.title,
        description: guide.description,
        inLanguage: "en",
        isAccessibleForFree: true,
        datePublished: guide.updated,
        dateModified: guide.updated,
        keywords: guide.tags.join(", "),
        author: { "@type": "Organization", name: "Ravikisan's Platform", url: base },
        publisher: { "@type": "Organization", name: "Ravikisan's Platform", url: base },
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        about: guide.tags.map((tag) => ({ "@type": "Thing", name: tag })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
          { "@type": "ListItem", position: 2, name: "Study Journal", item: `${base}/blog` },
          { "@type": "ListItem", position: 3, name: guide.title, item: url },
        ],
      },
    ],
  };
  return <PublicPage current="/blog" eyebrow={guide.category} title={guide.title} intro={guide.summary}>
    <JsonLd data={jsonLd} />
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
      <span>Reviewed {guide.updated}</span>
      <span aria-hidden="true">·</span>
      <span>Independent study guide — not official NEB material</span>
      <span className="flex flex-wrap gap-2">{guide.tags.map((tag) => <span key={tag} className="rounded-full border border-border/60 bg-muted/50 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">{tag}</span>)}</span>
    </div>
    <p className="rounded-2xl border border-border/70 bg-muted/30 p-5 text-sm leading-7 text-muted-foreground">{guide.description}</p>
    <div className="grid items-start gap-8 lg:grid-cols-[14rem_1fr]">
      <nav aria-label="In this guide" className="rounded-2xl border border-border/70 bg-card p-5 shadow-elev-2 lg:sticky lg:top-28"><h2 className="font-bold">In this guide</h2><ol className="mt-4 space-y-1 border-t border-border/60 pt-3">{guide.sections.map((section, i) => <li key={section.title}><a href={`#part-${i + 1}`} className="block rounded-lg px-2.5 py-2 text-sm leading-6 text-muted-foreground transition-colors hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{section.title}</a></li>)}</ol></nav>
      <article className="max-w-3xl space-y-10">{guide.sections.map((section, i) => <section key={section.title} id={`part-${i + 1}`} className="scroll-mt-8"><h2 className="text-2xl font-bold leading-9">{section.title}</h2>{section.paragraphs.map(text => <div key={text} className="mt-4"><MathMarkdown content={text} className="text-base leading-8 text-muted-foreground" /></div>)}</section>)}<div className="rounded-2xl border border-border/70 bg-muted/30 p-5 text-sm leading-7 text-muted-foreground"><p className="font-semibold text-foreground">Cite this page</p><p>{guide.title}. Ravikisan's Platform. {base}/blog/{guide.slug}. Independent study aid; not official NEB material.</p></div><Link href="/blog" className="inline-flex min-h-11 items-center gap-1.5 rounded-lg font-semibold text-primary underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">← All study guides</Link></article>
    </div>
  </PublicPage>;
}