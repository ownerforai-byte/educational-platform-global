import type { Metadata } from "next";

export function LegalDoc({
  title,
  updated,
  intro,
  doc,
  children,
}: {
  title: string;
  updated: string;
  intro: string;
  doc: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-6">
      <header>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
          Legal · {doc}
        </span>
        <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated: {updated}
        </p>
        <p className="mt-5 rounded-2xl border border-accent-amber/40 bg-accent-amber/10 px-4 py-3.5 text-sm leading-6 text-accent-amber shadow-elev-1">
          {intro}
        </p>
      </header>

      <div className="mt-2 space-y-6 text-[15px] leading-relaxed text-foreground/90">
        {children}
      </div>
    </div>
  );
}

export type { Metadata };
