import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Sigma } from "lucide-react";
import { MathMarkdown } from "@/components/content/math-markdown";
import {
  getClass12FormulaUnit,
  getClassifiedFormulaCatalog,
} from "@/features/formulas/classified-catalog";

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  const catalog = await getClassifiedFormulaCatalog();
  return catalog
    .filter((entry) => entry.class === "class-12")
    .map((entry) => ({
      subject: entry.subject,
      unit: entry.unit,
    }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string; unit: string }>;
}): Promise<Metadata> {
  const { subject, unit } = await params;
  const entry = await getClass12FormulaUnit(subject, unit);
  if (!entry) return { title: "Formula Sheet" };
  return {
    title: `${entry.title} — Class 12 ${entry.subjectName} Formulas · Ravikisan's Platform`,
    description: `${entry.formulaCount} Class 12 ${entry.subjectName} formulas for ${entry.unitTitle}, organised by topic.`,
  };
}

interface FormulaSection {
  heading: string;
  lines: string[];
}

function groupSections(lines: string[]): FormulaSection[] {
  const sections: FormulaSection[] = [];
  let current: FormulaSection | null = null;
  for (const line of lines) {
    if (line.startsWith("### ")) {
      current = { heading: line.slice(4).trim(), lines: [] };
      sections.push(current);
    } else {
      if (!current) {
        current = { heading: "Key Formulas", lines: [] };
        sections.push(current);
      }
      current.lines.push(line);
    }
  }
  return sections;
}

export default async function Class12UnitFormulaPage({
  params,
}: {
  params: Promise<{ subject: string; unit: string }>;
}) {
  const { subject, unit } = await params;
  const entry = await getClass12FormulaUnit(subject, unit);
  if (!entry) notFound();

  const sections = groupSections(entry.formulas);
  const unitNotesHref = `/class-12-notes/${entry.subject}/chapters/${entry.unit}`;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/formulas"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All Formula Sheets
        </Link>
        <Link
          href={unitNotesHref}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Open chapter notes
        </Link>
      </div>

      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Sigma className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Class 12 · {entry.subjectName}</span>
        </div>
        <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
          {entry.title}
        </h1>
        <p className="text-sm text-muted-foreground">
          {entry.formulaCount} formulas classified by topic in official NEB syllabus order.
        </p>
      </header>

      <div className="space-y-4">
        {sections.map((section) => (
          <section
            key={section.heading}
            className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
          >
            <h2 className="text-sm font-bold uppercase tracking-wide text-primary">
              {section.heading}
            </h2>
            <ul className="mt-3 space-y-2.5">
              {section.lines.map((line, idx) => (
                <li
                  key={`${section.heading}-${idx}`}
                  className="rounded-xl border border-border/50 bg-muted/20 px-3.5 py-2.5 text-sm text-foreground"
                >
                  <MathMarkdown content={line} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
