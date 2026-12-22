import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Sigma } from "lucide-react";
import { MathMarkdown } from "@/components/content/math-markdown";
import {
  getClass12FormulaUnit,
  getClassifiedFormulaCatalog,
} from "@/features/formulas/classified-catalog";
import { classifyFormulaLine, type FormulaKind } from "@/features/formulas/formula-sheet";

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

/**
 * Border + chip treatment per classified formula kind — same palette as the
 * Class 11 unit sheet so both classes look identical.
 */
const KIND_CARD: Record<FormulaKind, string> = {
  display: "border border-cyan-500/30 border-l-4 border-l-cyan-500/75 bg-gradient-to-br from-cyan-500/[0.09] to-violet-500/[0.045] px-3.5 py-2.5",
  equation: "border border-cyan-500/25 border-l-4 border-l-cyan-500/60 bg-cyan-500/[0.05] px-3.5 py-2.5",
  definition: "border border-emerald-500/30 border-l-4 border-l-emerald-500/60 bg-emerald-500/[0.05] px-3.5 py-2.5",
  rule: "border border-amber-500/30 border-l-4 border-l-amber-500/60 bg-amber-500/[0.05] px-3.5 py-2.5",
  note: "border border-border/50 bg-muted/15 px-3.5 py-2.5",
};

const KIND_LABEL: Record<FormulaKind, string> = {
  display: "Formula",
  equation: "Equation",
  definition: "Definition",
  rule: "Rule",
  note: "Note",
};

const KIND_CHIP: Record<FormulaKind, string> = {
  display: "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  equation: "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  definition: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rule: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  note: "border-border/60 bg-muted/30 text-muted-foreground",
};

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
            <ul className="mt-3 space-y-3">
              {section.lines.map((line, idx) => {
                const classified = classifyFormulaLine(line);
                const kind = classified.kind;
                return (
                  <li
                    key={`${section.heading}-${idx}`}
                    className="rounded-xl border border-border/50 bg-card/60 px-3.5 py-2.5 text-sm text-foreground"
                  >
                    <div className="mb-1.5 flex items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${KIND_CHIP[kind]}`}
                      >
                        {KIND_LABEL[kind]}
                      </span>
                    </div>
                    <div className={KIND_CARD[kind]}>
                      <MathMarkdown content={line} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
