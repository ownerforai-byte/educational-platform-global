"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { helpItems } from "@/lib/platform-content";

export function HelpSearch() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(helpItems.map(item => item.category))];
  const results = useMemo(() => helpItems.filter(item =>
    (category === "All" || item.category === category) &&
    `${item.question} ${item.answer} ${item.category}`.toLowerCase().includes(query.trim().toLowerCase())
  ), [query, category]);
  return <section aria-labelledby="help-search-title" className="space-y-5">
    <h2 id="help-search-title" className="text-xl font-bold tracking-tight text-foreground">Find your answer</h2>
    <div>
      <label htmlFor="help-query" className="block text-sm font-medium">Search accounts, access, sparks, or study tools</label>
      <div className="relative mt-2">
        <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <input id="help-query" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="For example: plans or content sparks" className="min-h-12 w-full rounded-2xl border border-border bg-card py-3 pl-12 pr-4 text-base shadow-elev-1 transition-colors placeholder:text-muted-foreground/70 focus-visible:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
      </div>
    </div>
    <div className="flex flex-wrap gap-2.5" aria-label="Filter help topics">
      {categories.map(value => <button type="button" key={value} aria-pressed={value === category} onClick={() => setCategory(value)} className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${value === category ? "border-primary/30 bg-primary text-primary-foreground shadow-elev-1" : "border-border/70 bg-card text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground"}`}>{value}</button>)}
    </div>
    <p role="status" aria-live="polite" className="text-sm text-muted-foreground">{results.length} {results.length === 1 ? "answer" : "answers"} found</p>
    <div className="space-y-3">
      {results.map(item => <details key={item.question} className="group rounded-2xl border border-border/70 bg-card p-5 shadow-elev-1 transition-colors open:border-primary/25 hover:border-border">
        <summary className="flex cursor-pointer list-none items-start justify-between gap-3 rounded-md text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"><span>{item.question}</span><ChevronDown aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" /></summary>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">{item.answer}</p>
      </details>)}
      {results.length === 0 && <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 p-6"><p>No matching answers. Try a shorter phrase or another topic.</p><button type="button" onClick={() => { setQuery(""); setCategory("All"); }} className="mt-3 inline-flex min-h-11 items-center rounded-full border border-border bg-card px-4 py-2 font-semibold text-primary transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">Clear filters</button></div>}
    </div>
    <p className="text-sm text-muted-foreground">Still need help? <Link href="/contact" className="font-semibold text-primary underline underline-offset-4">Prepare a support request</Link>.</p>
  </section>;
}