"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import type { ClassifiedFormulaIndexItem } from "@/features/formulas/classified-catalog";
import { cn } from "@/lib/utils";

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
                {group.rows.map((row) => (
                  <Link
                    key={row.id}
                    href={row.href}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-card px-4 py-3 transition hover:border-primary/40 hover:shadow-sm"
                  >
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
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
