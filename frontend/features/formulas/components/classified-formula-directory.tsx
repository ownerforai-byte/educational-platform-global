"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import type { ClassifiedFormulaIndexItem } from "@/features/formulas/classified-catalog";
import { cn } from "@/lib/utils";
import { classifyFormulaLine, type FormulaKind } from "@/features/formulas/classify-formula-line";

const CLASS_FILTERS = [
  { value: "", label: "All classes" },
  { value: "class-11", label: "Class 11" },
  { value: "class-12", label: "Class 12" },
] as const;

const SUBJECT_FILTERS = [
  { value: "", label: "All subjects" },
  { value: "physics", label: "Physics" },
  { value: "chemistry", label: "Chemistry" },
  { value: "biology", label: "Biology" },
  { value: "mathematics", label: "Mathematics" },
  { value: "english", label: "English" },
  { value: "nepali", label: "Nepali" },
] as const;

const KIND_CHIP: Record<FormulaKind, string> = {
  display: "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  equation: "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  definition: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rule: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  note: "border-border/60 bg-muted/30 text-muted-foreground",
};

const KIND_SHORT: Record<FormulaKind, string> = {
  display: "ƒ",
  equation: "=",
  definition: "def",
  rule: "rule",
  note: "note",
};

function classLabel(classDir: string): string {
  if (classDir === "class-11") return "Class 11";
  if (classDir === "class-12") return "Class 12";
  return classDir;
}

export function ClassifiedFormulaDirectory({
  items,
}: {
  items: ClassifiedFormulaIndexItem[];
}) {
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [query, setQuery] = useState("");

  const needle = query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (selectedClass && item.classDir !== selectedClass) return false;
    if (selectedSubject && item.subject !== selectedSubject) return false;
    if (!needle) return true;
    return (
      item.title.toLowerCase().includes(needle) ||
      item.subjectName.toLowerCase().includes(needle) ||
      item.unit.toLowerCase().includes(needle) ||
      classLabel(item.classDir).toLowerCase().includes(needle)
    );
  });

  const groups = new Map<string, { label: string; rows: ClassifiedFormulaIndexItem[] }>();
  for (const item of filtered) {
    const key = `${item.classDir}:${item.subject}`;
    let group = groups.get(key);
    if (!group) {
      group = {
        label: `${classLabel(item.classDir)} · ${item.subjectName}`,
        rows: [],
      };
      groups.set(key, group);
    }
    group.rows.push(item);
  }

  const totalFormulas = filtered.reduce((sum, item) => sum + item.formulaCount, 0);
  // Formula-kind census across every visible sheet: lets the directory show
  // how many of the classified formulas are equations, definitions, rules.
  const kindCensus = new Map<FormulaKind, number>();
  for (const item of filtered) {
    for (const line of item.formulaPreview ?? []) {
      const kind = classifyFormulaLine(line).kind;
      kindCensus.set(kind, (kindCensus.get(kind) ?? 0) + 1);
    }
  }

  return (
    <section aria-label="All subjects classified formula index" className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          All Subjects in Unit Order
        </h2>
        <p className="text-sm text-muted-foreground">
          Browse every available Class 11 and Class 12 formula sheet across all six subjects,
          grouped strictly by official NEB syllabus unit order.
        </p>
      </div>

      <div className="space-y-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search formulas, units, or subjects…"
            aria-label="Search formula sheets"
            className="h-10 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CLASS_FILTERS.map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setSelectedClass(opt.value)}
              aria-pressed={selectedClass === opt.value}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold transition",
                selectedClass === opt.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {SUBJECT_FILTERS.map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setSelectedSubject(opt.value)}
              aria-pressed={selectedSubject === opt.value}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold transition",
                selectedSubject === opt.value
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <p className="text-xs font-medium text-muted-foreground">
          {filtered.length} units · {totalFormulas.toLocaleString()} formulas
        </p>
        {kindCensus.size > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-border/50 pt-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Classification
            </span>
            {(Object.keys(KIND_SHORT) as FormulaKind[]).map((kind) => {
              const count = kindCensus.get(kind) ?? 0;
              if (count === 0) return null;
              return (
                <span
                  key={kind}
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${KIND_CHIP[kind]}`}
                >
                  <span aria-hidden>{KIND_SHORT[kind]}</span>
                  {count.toLocaleString()} {kind === "display" ? "formulas" : `${kind}s`}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {groups.size === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No formula units match your current filter.
        </div>
      ) : (
        <div className="space-y-6">
          {[...groups.entries()].map(([key, group]) => (
            <div key={key} className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-bold text-foreground">{group.label}</h3>
                <span className="rounded-full border border-border/70 bg-muted/40 px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                  {group.rows.length} units
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.rows.map((row) => {
                  const rowKinds = new Map<FormulaKind, number>();
                  for (const line of row.formulaPreview ?? []) {
                    const kind = classifyFormulaLine(line).kind;
                    rowKinds.set(kind, (rowKinds.get(kind) ?? 0) + 1);
                  }
                  const topKinds = (Object.keys(KIND_SHORT) as FormulaKind[])
                    .filter((kind) => (rowKinds.get(kind) ?? 0) > 0)
                    .slice(0, 3);
                  return (
                  <Link
                    key={row.id}
                    href={row.href}
                    className="group flex flex-col gap-2 rounded-xl border border-border/70 bg-card px-4 py-3 transition hover:border-primary/40 hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {row.title}
                        </p>
                        <p className="text-xs font-medium text-primary">
                          {row.formulaCount} formulas
                        </p>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </div>
                    {topKinds.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1">
                        {topKinds.map((kind) => (
                          <span
                            key={kind}
                            className={`inline-flex items-center rounded-full border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${KIND_CHIP[kind]}`}
                          >
                            {KIND_SHORT[kind]} {rowKinds.get(kind)}
                          </span>
                        ))}
                      </div>
                    )}
                  </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
