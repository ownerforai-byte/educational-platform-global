"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bookmark, ChevronRight, Clipboard, Search } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { chat } from "@/lib/api/ai";
import { readBookmarks, toggleBookmark } from "@/lib/bookmarks";
import type { SubjectSyllabus } from "@/lib/core/syllabus";
import { MathMarkdown } from "@/components/content/math-markdown";
import type { BlueprintFile } from "./neb-blueprint";

type Question = { question: string; marks?: string; solution?: string; unit?: string; group?: string; rubric?: string[] };
type Paper = { year: number; title: string; units: string[]; questions: Question[] };
type Bank = { pyqs: Paper[]; grid?: BlueprintFile };
type Props = {
  tracks: { slug: string; subjects: Pick<SubjectSyllabus, "name" | "slug">[] }[];
  grade: string;
  subject: SubjectSyllabus;
  initial: Record<string, string>;
};
const instructions = {
  Solve: "Solve every part in order. Show formulas, units, reasoning, suggested marking points, a common mistake and a clear final answer.",
  "Model paper": "Create an original practice paper with sections, marks and a separate answer key. Follow the supplied grid when available.",
  Patterns: "Use the supplied questions to identify repeated concepts with examples. Recommend revision priorities without claiming to predict future questions.",
  "From notes": "Turn this material into increasingly challenging exam practice with a separate answer key.",
  Similar: "Write a fresh question testing the same concept and marks, with its worked solution below.",
  "Check answer": "Review the student's answer. Use any supplied marking guide, estimate a score and show how to improve the answer.",
};
type Mode = keyof typeof instructions;
const tabs = ["Chapters", "Past bank", "AI Paper", "Grid", "Saved", "Study"];
const panel = "rounded-2xl border border-slate-200 bg-card p-4 shadow-sm dark:border-white/15";
const field = "w-full min-w-0 rounded-xl border bg-background px-4 py-3 text-base";
const action = "inline-flex items-center justify-center gap-2 rounded-xl bg-[#086b89] px-4 py-3 text-sm font-bold text-white disabled:opacity-50";
const secondary = "inline-flex items-center gap-2 rounded-xl bg-sky-700/10 px-3 py-2 text-sm font-semibold text-sky-800 dark:text-sky-200";

function Choices({ values, current, choose }: { values: string[]; current: string; choose: (v: string) => void }) {
  return <div className="flex flex-wrap gap-2">{values.map(v =>
    <button key={v} type="button" aria-pressed={current === v} className={current === v ? action : secondary} onClick={() => choose(v)}>{v}</button>
  )}</div>;
}

// Kotlin String.hashCode uses UTF-16 code units. Keep bookmark identifiers portable.
export function paperItemId(year: number, number: number, text: string) {
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (Math.imul(31, hash) + text.charCodeAt(i)) | 0;
  return [year, number, hash].join("-");
}

export function PaperStudio({ grade, subject, tracks, initial }: Props) {
  const [bank, setBank] = useState<Bank>();
  const [failed, setFailed] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [tab, setTab] = useState(initial.solve ? "AI Paper" : initial.year || initial.q ? "Past bank" : tabs.includes(initial.tab) ? initial.tab : "Chapters");
  const [query, setQuery] = useState(initial.q ?? "");
  const [sort, setSort] = useState("Syllabus");
  const [unit, setUnit] = useState("");
  const [year, setYear] = useState(initial.year ?? "");
  const [item, setItem] = useState(initial.item ?? "");
  const [marks, setMarks] = useState("All marks");
  const [repeats, setRepeats] = useState(false);
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState<string[]>(() =>
    typeof window !== "undefined" ? readBookmarks().map(b => b.id) : [],
  );
  const [mode, setMode] = useState<Mode>(initial.solve ? "Solve" : "Model paper");
  const [material, setMaterial] = useState([initial.solve, initial.marks && initial.marks + " marks"].filter(Boolean).join("\n"));
  const [answer, setAnswer] = useState("");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [solution, setSolution] = useState<Question>();
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef(0);
  const slug = subject.slug;
  const label = "Class " + grade.split("-")[1] + " · " + subject.name;
  const prefix = "pyq:" + grade + ":" + slug + ":";
  const path = "/pyqs?grade=" + grade + "&subject=" + slug;
  useEffect(() => {
    const controller = new AbortController();
    apiFetch<Bank>("/api/mobile/subject-bank?classSlug=" + grade + "&subjectSlug=" + slug, { signal: controller.signal })
      .then(data => {
        if (!controller.signal.aborted) {
          setFailed(false);
          setBank(data);
          setSaved(readBookmarks().map(b => b.id));
        }
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => { controller.abort(); request.current++; };
  }, [grade, slug, refresh]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 4200);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    if (solution && dialog.current) {
      if (dialog.current.showModal) dialog.current.showModal();
      else dialog.current.setAttribute("open", "");
    }
  }, [solution]);

  const papers = bank?.pyqs ?? [];
  const rows = papers.flatMap(p => p.questions.map((q, i) => ({
    ...q, unit: q.unit || (p.units.length === 1 ? p.units[0] : undefined),
    year: String(p.year), number: i + 1, id: paperItemId(p.year, i + 1, q.question),
  })));
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
  const counts = new Map<string, number>();
  for (const q of rows) counts.set(norm(q.question), (counts.get(norm(q.question)) ?? 0) + 1);
  const grid = bank?.grid;
  const chapters = subject.units.map(c => ({
    ...c, weight: grid?.units.find(w => w.unit === c.id), questions: rows.filter(q => q.unit === c.id),
  }));
  const ordered = chapters.filter(c => norm([c.title, ...c.topics].join(" ")).includes(norm(query)));
  if (sort === "Priority") ordered.sort((a, b) => b.questions.length - a.questions.length);
  if (sort === "Marks") ordered.sort((a, b) => (b.weight?.marks ?? b.weight?.marksEstimate ?? 0) - (a.weight?.marks ?? a.weight?.marksEstimate ?? 0));
  const matches = rows.filter(q => (!unit || q.unit === unit) && (!year || q.year === year) && (!item || item === q.id)
    && (marks === "All marks" || q.marks === marks) && (!repeats || (counts.get(norm(q.question)) ?? 0) > 1)
    && (tab !== "Saved" || saved.includes(prefix + q.id))
    && norm([q.question, q.year, subject.name, q.unit?.replace(/-/g, " "), chapters.find(c => c.id === q.unit)?.title].join(" ")).includes(norm(query)));
  const sections = new Map<string, typeof rows>();
  for (const row of matches) {
    const group = row.group || (row.marks ? row.marks + (row.marks === "1" ? " mark" : " marks") : "Questions");
    if (!sections.has(group)) sections.set(group, []);
    sections.get(group)!.push(row);
  }
  function reset() {
    setUnit(""); setYear(""); setItem(""); setQuery(""); setMarks("All marks"); setRepeats(false);
  }
  function openAI(task: Mode, text: string) {
    request.current++; setBusy(false); setOutput(""); setAnswer(""); setMode(task); setMaterial(text); setTab("AI Paper");
    dialog.current?.close?.(); setSolution(undefined);
  }
  function save(id: string, title: string, href: string) {
    const added = toggleBookmark({ id: prefix + id, kind: "pyq", title, subtitle: label, href });
    setSaved(readBookmarks().map(b => b.id));
    setNotice(added ? "Saved to Bookmarks · Papers and questions" : "Removed from Bookmarks");
  }
  function bookmark(id: string, title: string, href: string) {
    const active = saved.includes(prefix + id);
    return <button className={secondary} aria-pressed={active} onClick={() => save(id, title, href)}>
      <Bookmark size={16} fill={active ? "currentColor" : "none"}/>{active ? "Remove bookmark" : "Save"}
    </button>;
  }
  const modelText = chapters.map(c => c.title).join("\n") + (grid ? "\n" + JSON.stringify(grid) : "");
  const input = material.trim() || (mode === "Model paper" ? modelText : "");
  async function ask() {
    const id = ++request.current;
    setBusy(true); setOutput("");
    try {
      const result = await chat([{ role: "user", content: [label, instructions[mode],
        "Label generated practice and scoring as estimates.", input,
        mode === "Check answer" ? "Student response\n" + answer : ""].join("\n") }]);
      if (!result.response?.trim()) throw new Error("No response received. Try again.");
      if (request.current === id) setOutput(result.response);
    } catch (error) {
      if (request.current === id) setNotice(error instanceof Error ? error.message : "Please retry.");
    } finally { if (request.current === id) setBusy(false); }
  }
  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setNotice("Answer copied"); }
    catch { setNotice("Select the answer text to copy it."); }
  }
  const search = (name: string) => <label className="relative block">
    <Search className="absolute left-3 top-3.5 size-5 text-muted-foreground"/>
    <input type="search" className={field + " pl-11"} aria-label={name} placeholder={name} value={query} onChange={e => setQuery(e.target.value)}/>
  </label>;
  const pending = <p className={panel + " text-center text-muted-foreground"}>Past questions coming soon for {label}.</p>;
  return <main className="mx-auto w-full max-w-4xl space-y-4 px-3 py-5 pb-28">
    {notice && <button role="status" className="fixed inset-x-4 top-6 z-50 mx-auto max-w-md rounded-3xl bg-slate-900 px-5 py-4 text-white shadow-xl" onClick={() => setNotice("")}>{notice}</button>}
    <header className="rounded-2xl bg-[#086b89] px-5 py-5 text-white">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Exam practice</h1>
        <Link href="/bookmarks" className="flex items-center gap-2 text-sm"><Bookmark size={17}/>Bookmarks</Link>
      </div>
      <p className="mt-1 text-sm text-sky-100">Choose a chapter, open a paper or work through a question with Veer.</p>
      <div className="mt-4 flex gap-2 text-foreground">
        <select aria-label="Class" className={field + " max-w-36"} value={grade}
          onChange={e => { window.location.href = "/pyqs?grade=" + e.target.value + "&q=" + encodeURIComponent(query); }}>
          {tracks.map(t => <option key={t.slug} value={t.slug}>Class {t.slug.split("-")[1]}</option>)}
        </select>
        <select aria-label="Subject" className={field} value={slug}
          onChange={e => { window.location.href = "/pyqs?grade=" + grade + "&subject=" + e.target.value + "&q=" + encodeURIComponent(query); }}>
          {tracks.find(t => t.slug === grade)?.subjects.map(s => <option key={s.slug} value={s.slug}>{s.name}</option>)}
        </select>
      </div>
    </header>
    <Choices values={tabs} current={tab} choose={v => { if (tab !== v) { reset(); setTab(v); } }}/>
    {failed ? <div className={panel} role="alert">The archive could not load. <button className={secondary} onClick={() => { setFailed(false); setRefresh(v => v + 1); }}>Retry</button></div>
      : !bank && <p role="status">Loading the question bank…</p>}
    {(tab === "Chapters" || tab === "Grid") && <>
      {tab === "Grid" && <section className={panel + " space-y-3"}>
        <h2 className="text-xl font-bold">{label} · Exam grid</h2>
        <p>{grid?.source || "Exam specifications coming soon"}</p>
        {grid?.totalMarks != null && <p>Theory · {grid.totalMarks} marks</p>}
        <p className="text-sm text-muted-foreground">Duration, pass marks and internal assessment · Coming soon</p>
        <button className={action} onClick={() => openAI("Model paper", modelText)}>Build a practice paper</button>
      </section>}
      {search("Search chapters")}
      <Choices values={["Syllabus", "Priority", "Marks"]} current={sort} choose={setSort}/>
      {sort === "Priority" && <p className="text-sm text-muted-foreground">Chapters with more archived questions appear first.</p>}
      {!ordered.length && <p>{query ? "No chapters match your search." : "Chapter list coming soon."}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {ordered.map(c => {
          const weight = c.weight;
          const value = weight?.marks ?? weight?.marksEstimate;
          return <section key={c.id} className={panel + " flex flex-col gap-3"}>
            <button className="flex items-center justify-between gap-3 text-left font-bold" onClick={() => { reset(); setUnit(c.id); setTab("Past bank"); }}>
              {c.title}<ChevronRight className="size-5 shrink-0 text-primary"/>
            </button>
            <p className="text-sm font-semibold text-sky-800 dark:text-sky-200">
              {c.questions.length ? c.questions.length + " questions" : bank ? "Questions coming soon" : "Chapter practice"}
              {value != null && " · " + (weight?.verified && weight.marks != null ? "" : "Estimated ") + value + " marks"}
            </p>
            {tab === "Grid" && <>
              {value != null && <progress className="w-full accent-sky-700" value={value} max={grid?.totalMarks ?? 100}/>}
              <p>{weight?.concepts?.join(" · ")}</p>
              <p className="text-sm">{weight?.verified ? "Grid" : "Estimated"} question mix · {Object.entries(weight?.questionTypes ?? {}).map(([k,v]) => k + " " + v).join(", ") || "Coming soon"}</p>
              <p className="text-sm">Skills · {Object.entries(weight?.cognitive ?? {}).map(([k,v]) => k + " " + v + "%").join(", ") || "Coming soon"}</p>
            </>}
            <p className="line-clamp-2 text-sm text-muted-foreground">{c.questions[0]?.question || c.topics.slice(0, 3).join(" · ")}</p>
            <button className={secondary + " mt-auto self-start"} onClick={() => openAI("From notes", [c.title, ...c.topics].join("\n"))}>Practice chapter</button>
          </section>;
        })}
      </div>
      {tab === "Grid" && <p className={panel}>Marking rules · Coming soon</p>}
    </>}
    {(tab === "Past bank" || tab === "Saved") && <>
      {!year && !unit && <section>
        <h2 className="mb-2 font-bold">{tab === "Saved" ? "Saved papers" : "Papers by year"}</h2>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {papers.filter(p => tab !== "Saved" || saved.includes(prefix + p.year)).map(p => <article key={p.year} className={panel + " min-w-64 max-w-sm shrink-0 space-y-3"}>
            <h3 className="font-bold">{p.title}</h3><p>{p.year} · {p.questions.length} questions</p>
            <div className="flex flex-wrap gap-2">
              <button className={secondary} onClick={() => { reset(); setYear(String(p.year)); setTab("Past bank"); }}>Open paper</button>
              {bookmark(String(p.year), subject.name + " · " + p.year, path + "&year=" + p.year)}
            </div>
          </article>)}
        </div>
      </section>}
      {year && <section className={panel + " space-y-2 border-orange-300"}>
        <h2 className="font-bold">{label} · {year}</h2>
        {papers.filter(p => String(p.year) === year).map(p => <div key={p.year} className="space-y-2">
          <p>{p.title} · {p.questions.length} questions</p>
          <p className="text-sm text-muted-foreground">Pass marks and duration · Coming soon</p>
          {bookmark(year, subject.name + " · " + year, path + "&year=" + year)}
        </div>)}
      </section>}
      {unit && <h2 className="text-lg font-bold">{chapters.find(c => c.id === unit)?.title}</h2>}
      {search("Search questions or years")}
      <Choices values={["All marks", ...new Set(rows.flatMap(q => q.marks ? [q.marks] : []))]} current={marks} choose={setMarks}/>
      <div className="flex flex-wrap items-center gap-3">
        <button aria-pressed={repeats} className={repeats ? action : secondary} onClick={() => setRepeats(v => !v)}>Repeats</button>
        <button className="text-sm font-semibold text-primary" onClick={reset}>Reset filters</button>
        <span className="ml-auto text-sm">{matches.length} questions</span>
      </div>
      {matches.length > 0 && <button className={secondary} onClick={() => openAI("Patterns", matches.map(q => q.year + " · " + q.question).join("\n"))}>Explore patterns</button>}
      {bank && !matches.length && (tab === "Saved" ? <p>No saved questions for this subject.</p> :
        !rows.length || unit && !rows.some(q => q.unit === unit) ? pending : <p>No matching questions. Reset the filters to see the full bank.</p>)}
      {[...sections].map(([heading, group]) => <section className="space-y-3" key={heading}>
        <h3 className="font-bold text-orange-700 dark:text-orange-300">{heading}</h3>
        {group.map(q => {
          const title = [subject.name, q.year, "Q" + q.number, q.marks && q.marks + " marks"].filter(Boolean).join(" · ");
          const text = title + "\n" + q.question;
          return <article key={q.id} className={panel + " space-y-4"}>
            <p className="text-sm font-semibold text-muted-foreground">{title} · {chapters.find(c => c.id === q.unit)?.title || q.unit?.replace(/-/g, " ")}</p>
            <MathMarkdown content={q.question}/>
            <details><summary className="cursor-pointer text-sm font-semibold">Rubric</summary>
              <p className="mt-2 whitespace-pre-line rounded-xl bg-muted p-3">{q.rubric?.join("\n") || "Marking guide coming soon"}</p>
            </details>
            <div className="flex flex-wrap gap-2 border-t pt-3">
              <button className={action} onClick={() => q.solution?.trim() ? setSolution(q) : openAI("Solve", text)}>Solve with AI</button>
              {bookmark(q.id, title, path + "&year=" + q.year + "&item=" + q.id)}
              <button className={secondary} onClick={() => openAI("Similar", text)}>Similar question</button>
              <button className={secondary} onClick={() => openAI("Check answer", text + "\n" + (q.rubric?.join("\n") ?? ""))}>Check my answer</button>
            </div>
          </article>;
        })}
      </section>)}
    </>}
    {tab === "AI Paper" && <section className={panel + " space-y-4"}>
      <Choices values={Object.keys(instructions)} current={mode} choose={v => openAI(v as Mode, material)}/>
      <label className="block font-semibold">Question, chapter or notes
        <textarea className={field + " mt-2 font-normal"} rows={7} value={material} disabled={busy}
          placeholder={mode === "Model paper" ? "Use the current syllabus or enter your own topics" : "Paste material or select a question"}
          onChange={e => { setMaterial(e.target.value); setOutput(""); }}/>
      </label>
      <div className="flex flex-wrap gap-2">
        <button className={secondary} onClick={() => { reset(); setTab("Past bank"); }}>Choose a question</button>
        <button className={secondary} onClick={() => { reset(); setTab("Chapters"); }}>Choose chapter</button>
        <button className={secondary} disabled={busy} onClick={async () => {
          try { setMaterial(await navigator.clipboard.readText()); setOutput(""); }
          catch { setNotice("Paste directly into the text box."); }
        }}><Clipboard size={15}/>Paste</button>
      </div>
      {mode === "Check answer" && <label className="block font-semibold">Your written answer
        <textarea className={field + " mt-2 font-normal"} value={answer} disabled={busy} rows={5} onChange={e => { setAnswer(e.target.value); setOutput(""); }}/>
        <span className="text-xs text-muted-foreground">Photo answers coming soon</span>
      </label>}
      <button className={action} disabled={busy || !input || mode === "Check answer" && !answer.trim()} onClick={ask}>
        {busy ? "Preparing your response…" : "Ask Veer · " + mode}
      </button>
      {output && <article className="space-y-3 border-t pt-4"><h2 className="font-bold">Veer response</h2>
        <MathMarkdown content={output}/><button className={secondary} onClick={() => copy(output)}>Copy answer</button>
      </article>}
    </section>}
    {tab === "Study" && <FocusPanel/>}
    <nav className="flex flex-wrap gap-2 border-t pt-4" aria-label="Study tools">
      {[["/pyqs?library=1", "Theory library"], ["/search", "Search"], ["/progress", "My progress"],
        ["/practice/mistakes", "Review mistakes"], ["/srs", "Flashcards"], ["/quiz", "Quiz practice"], ["/community", "Community"]].map(([href, title]) =>
          <Link key={href} href={href} className={secondary}>{title}</Link>)}
    </nav>
    {solution && <dialog ref={dialog} aria-label="Worked solution" onClose={() => setSolution(undefined)}
      className="m-auto max-h-[85dvh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl bg-card p-5 text-foreground backdrop:bg-slate-950/50">
      <div className="flex justify-between"><h2 className="font-bold">Worked solution</h2>
        <button className={secondary} onClick={() => setSolution(undefined)}>Close</button></div>
      <MathMarkdown content={solution.question}/><MathMarkdown content={solution.solution ?? ""}/>
      <div className="flex flex-wrap gap-2">
        <button className={secondary} onClick={() => copy(solution.solution ?? "")}>Copy answer</button>
        <button className={action} onClick={() => openAI("Check answer", [solution.question, solution.marks && solution.marks + " marks", solution.rubric?.join("\n")].filter(Boolean).join("\n"))}>Check my answer</button>
      </div>
      {notice && <p role="status">{notice}</p>}
    </dialog>}
  </main>;
}

function FocusPanel() {
  const [seconds, setSeconds] = useState(1500);
  const [end, setEnd] = useState<number>();
  useEffect(() => {
    if (!end) return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(left);
      if (!left) setEnd(undefined);
    }, 250);
    return () => clearInterval(timer);
  }, [end]);
  return <section className={panel + " space-y-4 text-center"}>
    <h2 className="text-lg font-bold">Study time</h2>
    <div className="mx-auto grid size-48 place-items-center rounded-full border-8 border-sky-700/20 text-4xl font-bold tabular-nums">
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
    </div>
    <div className="flex justify-center gap-2">
      <button className={action} disabled={!seconds} onClick={() => setEnd(end ? undefined : Date.now() + seconds * 1000)}>{end ? "Pause" : "Start focus"}</button>
      <button className={secondary} onClick={() => { setEnd(undefined); setSeconds(1500); }}>Reset</button>
    </div>
    <p>Daily goal and study streak · Coming soon</p>
    <p>Activity history and weekly totals · Coming soon</p>
  </section>;
}
