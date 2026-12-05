#!/usr/bin/env node
/**
 * build-language-unit-solution-docs — generate self-contained HTML unit
 * solution & study documents for NEB Class 11 & 12 English and Nepali units
 * not yet covered by standalone `/resources/` solution sheets.
 *
 * Additive only — reads `content/notes/concepts/class-{11,12}/{english,nepali}`
 * JSONs and writes clean, iframe-ready HTML documents into
 * `frontend/public/resources/{english-xi,english-xii,nepali-xi,nepali-xii}/`.
 *
 * Run: node content-tools/build-language-unit-solution-docs.mjs
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const SCAFFOLD_RE =
  /at fill|भर्ने चरणमा|english-plan\.md|nepali-plan\.md|completed in the unit fill pass/i;

const SPECS = [
  // Class 11 English (all 6 syllabus units)
  {
    srcDir: "content/notes/concepts/class-11/english/language-development",
    outFile: "frontend/public/resources/english-xi/unit-01-language-development-solutions.html",
    lang: "en",
    title: "English XI Unit 1 — Section I: Language Development (Units 1–17) Solutions",
    subtitle: "NEB Grade 11 Compulsory English · Full NEB Exam Solutions, Summaries, Grammar & Practice",
    theme: "english",
  },
  {
    srcDir: "content/notes/concepts/class-11/english/language-and-grammar",
    outFile: "frontend/public/resources/english-xi/unit-02-language-and-grammar-solutions.html",
    lang: "en",
    title: "English XI Unit 2 — Grammar & Vocabulary Solutions",
    subtitle: "NEB Grade 11 Compulsory English · Grammar Rules, Vocabulary Building & Worked Drills",
    theme: "english",
  },
  {
    srcDir: "content/notes/concepts/class-11/english/reading-and-comprehension",
    outFile: "frontend/public/resources/english-xi/unit-03-reading-and-comprehension-solutions.html",
    lang: "en",
    title: "English XI Unit 3 — Short Stories & Poems Solutions",
    subtitle: "NEB Grade 11 Literature · All 7 Short Stories & 5 Poems Complete Exercise Solutions",
    theme: "english",
  },
  {
    srcDir: "content/notes/concepts/class-11/english/literature-essays-plays",
    outFile: "frontend/public/resources/english-xi/unit-04-literature-essays-plays-solutions.html",
    lang: "en",
    title: "English XI Unit 4 — Essays & One-Act Plays Solutions",
    subtitle: "NEB Grade 11 Literature · All 5 Essays & 3 One-Act Plays Complete Solutions",
    theme: "english",
  },
  {
    srcDir: "content/notes/concepts/class-11/english/writing-and-composition",
    outFile: "frontend/public/resources/english-xi/unit-05-writing-and-composition-solutions.html",
    lang: "en",
    title: "English XI Unit 5 — Writing & Composition Solutions",
    subtitle: "NEB Grade 11 Compulsory English · Essays, Letters, Reports, Articles & Exam Formats",
    theme: "english",
  },
  {
    srcDir: "content/notes/concepts/class-11/english/critical-thinking",
    outFile: "frontend/public/resources/english-xi/unit-06-critical-thinking-solutions.html",
    lang: "en",
    title: "English XI Unit 6 — Critical Thinking & Literary Interpretation Solutions",
    subtitle: "NEB Grade 11 Compulsory English · Analytical Thinking & Long-Answer Models",
    theme: "english",
  },

  // Class 12 English (Units 13-20 supplement + 4 remaining syllabus units)
  {
    srcDir: "content/notes/concepts/class-12/english/language-development",
    outFile: "frontend/public/resources/english-xii/unit-01-language-development-units-13-20-solutions.html",
    lang: "en",
    title: "English XII Unit 1 — Language Development (Units 13–20) Solutions",
    subtitle: "NEB Grade 12 Compulsory English · Units 13–20 Complete Study Notes & Solutions",
    theme: "english",
    fileFilter: (name) => /^(1[3-9]|20)-/.test(name),
  },
  {
    srcDir: "content/notes/concepts/class-12/english/literary-analysis",
    outFile: "frontend/public/resources/english-xii/unit-02-literary-analysis-solutions.html",
    lang: "en",
    title: "English XII Unit 2 — Section II: Literature (Stories, Poems, Essays & Plays) Solutions",
    subtitle: "NEB Grade 12 Compulsory English · Complete Literary Analysis, Summaries & Solutions",
    theme: "english",
  },
  {
    srcDir: "content/notes/concepts/class-12/english/writing-skills",
    outFile: "frontend/public/resources/english-xii/unit-03-writing-skills-solutions.html",
    lang: "en",
    title: "English XII Unit 3 — Writing Skills Solutions",
    subtitle: "NEB Grade 12 Compulsory English · Formal Letters, Essays, Reports, Reviews & Models",
    theme: "english",
  },
  {
    srcDir: "content/notes/concepts/class-12/english/oral-communication",
    outFile: "frontend/public/resources/english-xii/unit-04-oral-communication-solutions.html",
    lang: "en",
    title: "English XII Unit 4 — Oral Communication Solutions",
    subtitle: "NEB Grade 12 Compulsory English · Conversation, Debate, Presentations & Role Play",
    theme: "english",
  },
  {
    srcDir: "content/notes/concepts/class-12/english/grammar",
    outFile: "frontend/public/resources/english-xii/unit-05-grammar-solutions.html",
    lang: "en",
    title: "English XII Unit 5 — Grammar & Mechanics Solutions",
    subtitle: "NEB Grade 12 Compulsory English · Tenses, Clauses, Voice, Narration, Modals & Drills",
    theme: "english",
  },

  // Class 11 Nepali (remaining 3 syllabus units complementing existing nepali-xi ch01..ch12)
  {
    srcDir: "content/notes/concepts/class-11/nepali/bhasha-ra-vyakarana",
    outFile: "frontend/public/resources/nepali-xi/unit-01-bhasha-ra-vyakarana-solutions.html",
    lang: "ne",
    title: "नेपाली ११ एकाइ १ — भाषा र व्याकरण अभ्यास समाधान",
    subtitle: "NEB कक्षा ११ अनिवार्य नेपाली · पदप्रकरण, क्रिया, समास, शब्द-निर्माण र व्याकरण समाधान",
    theme: "nepali",
  },
  {
    srcDir: "content/notes/concepts/class-11/nepali/lekhan-ra-rachana",
    outFile: "frontend/public/resources/nepali-xi/unit-03-lekhan-ra-rachana-solutions.html",
    lang: "ne",
    title: "नेपाली ११ एकाइ ३ — लेखन र रचना अभ्यास समाधान",
    subtitle: "NEB कक्षा ११ अनिवार्य नेपाली · निबन्ध, चिठी, संवाद, दैनिकी र वक्तृता समाधान",
    theme: "nepali",
  },
  {
    srcDir: "content/notes/concepts/class-11/nepali/katha-natak-ra-sanskriti",
    outFile: "frontend/public/resources/nepali-xi/unit-04-katha-natak-ra-sanskriti-solutions.html",
    lang: "ne",
    title: "नेपाली ११ एकाइ ४ — साहित्यिक विधा र संस्कृति अभ्यास समाधान",
    subtitle: "NEB कक्षा ११ अनिवार्य नेपाली · कथा, कविता, नाटक, व्यङ्ग्य र सांस्कृतिक विमर्श समाधान",
    theme: "nepali",
  },

  // Class 12 Nepali (all 4 syllabus units)
  {
    srcDir: "content/notes/concepts/class-12/nepali/bhasha-tatha-vyakaran",
    outFile: "frontend/public/resources/nepali-xii/unit-01-bhasha-tatha-vyakaran-solutions.html",
    lang: "ne",
    title: "नेपाली १२ एकाइ १ — भाषा र व्याकरण अभ्यास समाधान",
    subtitle: "NEB कक्षा १२ अनिवार्य नेपाली · शब्दवर्ग, कारक, विभक्ति, समास, वाक्य रचना र शुद्धीकरण",
    theme: "nepali",
  },
  {
    srcDir: "content/notes/concepts/class-12/nepali/sahitya-adhyayan",
    outFile: "frontend/public/resources/nepali-xii/unit-02-sahitya-adhyayan-solutions.html",
    lang: "ne",
    title: "नेपाली १२ एकाइ २ — निर्धारित पाठ (पाठ १–१२) अभ्यास समाधान",
    subtitle: "NEB कक्षा १२ अनिवार्य नेपाली · आमाको सपनादेखि जीवन मार्गसम्म सम्पूर्ण पाठ समाधान",
    theme: "nepali",
  },
  {
    srcDir: "content/notes/concepts/class-12/nepali/lekhan-koushal",
    outFile: "frontend/public/resources/nepali-xii/unit-03-lekhan-koushal-solutions.html",
    lang: "ne",
    title: "नेपाली १२ एकाइ ३ — लेखन कौशल अभ्यास समाधान",
    subtitle: "NEB कक्षा १२ अनिवार्य नेपाली · निबन्ध, व्यावसायिक पत्र, प्रतिवेदन, समीक्षा र सृजनात्मक लेखन",
    theme: "nepali",
  },
  {
    srcDir: "content/notes/concepts/class-12/nepali/sanskriti-tatha-samaj",
    outFile: "frontend/public/resources/nepali-xii/unit-04-sanskriti-tatha-samaj-solutions.html",
    lang: "ne",
    title: "नेपाली १२ एकाइ ४ — संस्कृति र समाज अभ्यास समाधान",
    subtitle: "NEB कक्षा १२ अनिवार्य नेपाली · नेपाली संस्कृति, सामाजिक संरचना र पहिचान विमर्श समाधान",
    theme: "nepali",
  },
];

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function inline(text) {
  return esc(text)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*\n]+)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

function formatEntryValue(item) {
  if (typeof item === "string") return item;
  if (item && typeof item === "object") {
    if (item.question && item.answer) {
      return `**Q:** ${item.question}\n\n**Answer:** ${item.answer}`;
    }
    if (item.q && item.a) {
      return `**Q:** ${item.q}\n\n**Answer:** ${item.a}`;
    }
    if (item.term && item.meaning) {
      return `**${item.term}** — ${item.meaning}`;
    }
    return Object.entries(item)
      .filter(([, v]) => typeof v === "string" || typeof v === "number")
      .map(([k, v]) => `**${k}:** ${v}`)
      .join(" · ");
  }
  return "";
}

function mdToHtml(md) {
  const src = String(md ?? "").replace(/\r\n/g, "\n");
  const lines = src.split("\n");
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced svg block -> inline SVG diagram
    if (/^\s*```svg\b/i.test(line)) {
      const caption = line.replace(/^\s*```svg\s*/i, "").trim();
      i++;
      const svgLines = [];
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        svgLines.push(lines[i]);
        i++;
      }
      i++;
      const rawSvg = svgLines.join("\n").trim();
      if (rawSvg.startsWith("<svg")) {
        out.push('<figure class="svg-fig">');
        out.push(rawSvg);
        if (caption) {
          // Caption inside SVG fence titles often uses HTML entities; sanitize cleanly
          out.push(`<figcaption>${caption.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</figcaption>`);
        }
        out.push("</figure>");
      }
      continue;
    }

    // Generic fenced code block
    if (/^\s*```/.test(line)) {
      i++;
      const codeLines = [];
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      out.push(`<pre><code>${esc(codeLines.join("\n"))}</code></pre>`);
      continue;
    }

    if (/^###\s+/.test(line)) {
      out.push(`<h4>${inline(line.replace(/^###\s+/, ""))}</h4>`);
      i++;
      continue;
    }
    if (/^##\s+/.test(line)) {
      out.push(`<h3>${inline(line.replace(/^##\s+/, ""))}</h3>`);
      i++;
      continue;
    }
    if (/^#\s+/.test(line)) {
      out.push(`<h3>${inline(line.replace(/^#\s+/, ""))}</h3>`);
      i++;
      continue;
    }

    // Markdown table
    if (/^\s*\|/.test(line) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const header = line.split("|").slice(1, -1).map((c) => c.trim());
      i += 2;
      const rows = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) {
        rows.push(lines[i].split("|").slice(1, -1).map((c) => c.trim()));
        i++;
      }
      out.push('<div class="tablewrap"><table><thead><tr>');
      for (const h of header) out.push(`<th>${inline(h)}</th>`);
      out.push("</tr></thead><tbody>");
      for (const r of rows) {
        out.push("<tr>");
        for (const c of r) out.push(`<td>${inline(c)}</td>`);
        out.push("</tr>");
      }
      out.push("</tbody></table></div>");
      continue;
    }

    // Blockquote
    if (/^\s*>\s?/.test(line)) {
      const quoteLines = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        quoteLines.push(inline(lines[i].replace(/^\s*>\s?/, "")));
        i++;
      }
      out.push(`<blockquote>${quoteLines.join("<br>")}</blockquote>`);
      continue;
    }

    // Unordered / ordered list
    if (/^\s*[-*]\s+/.test(line)) {
      out.push("<ul>");
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        out.push(`<li>${inline(lines[i].replace(/^\s*[-*]\s+/, ""))}</li>`);
        i++;
      }
      out.push("</ul>");
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      out.push("<ol>");
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        out.push(`<li>${inline(lines[i].replace(/^\s*\d+\.\s+/, ""))}</li>`);
        i++;
      }
      out.push("</ol>");
      continue;
    }

    if (line.trim().length > 0) {
      const para = [];
      while (
        i < lines.length &&
        lines[i].trim().length > 0 &&
        !/^(\s*```|\s*#{1,3}\s|\s*[-*]\s|\s*\d+\.\s|\s*>\s?|\s*\|)/.test(lines[i])
      ) {
        para.push(lines[i].trim());
        i++;
      }
      out.push(`<p>${inline(para.join(" "))}</p>`);
      continue;
    }

    i++;
  }
  return out.join("\n");
}

function buildCss(theme) {
  if (theme === "nepali") {
    return `
:root{--ink:#1a1a2e;--maroon:#7b1e3a;--gold:#b8860b;--paper:#fdfaf3;--soft:#f4ecdd;--line:#e3d9c6}
*{box-sizing:border-box}
body{font-family:'Noto Sans Devanagari','Mangal',system-ui,sans-serif;background:var(--paper);color:var(--ink);margin:0;line-height:1.9}
.wrap{max-width:960px;margin:0 auto;padding:28px 18px 72px}
header{text-align:center;border-bottom:3px double var(--maroon);padding-bottom:16px;margin-bottom:24px}
header h1{color:var(--maroon);font-size:1.75rem;margin:.2em 0;line-height:1.35}
.meta{color:#57534e;font-size:.92rem;margin:.3em 0}
.toc{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px 18px;margin:0 0 24px}
.toc h2{margin:0 0 10px;font-size:1rem;color:var(--maroon)}
.toc ol{margin:0;padding-left:1.35em;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:4px 18px;font-size:.9rem}
.toc a{color:var(--maroon);text-decoration:none}
.toc a:hover{text-decoration:underline}
.card{background:#fff;border:1px solid var(--line);border-left:6px solid var(--maroon);border-radius:10px;padding:18px 22px;margin:20px 0;box-shadow:0 2px 6px rgba(0,0,0,.04)}
.card h2{color:var(--maroon);margin:0 0 10px;font-size:1.22rem;border-bottom:2px solid var(--soft);padding-bottom:6px}
.card h3{color:var(--ink);font-size:1.06rem;margin:16px 0 6px}
.card h4{color:var(--maroon);font-size:.98rem;margin:12px 0 4px}
.pill{display:inline-block;background:var(--soft);color:var(--maroon);border-radius:999px;padding:2px 10px;font-size:.78rem;font-weight:700;margin:2px 6px 8px 0}
blockquote{border-left:4px solid var(--gold);margin:10px 0;padding:6px 14px;background:#fffdf4}
.tablewrap{overflow-x:auto;margin:10px 0 14px}
table{width:100%;border-collapse:collapse;font-size:.92rem}
th{background:var(--maroon);color:#fff;padding:6px 10px;text-align:left}
td{border:1px solid var(--line);padding:6px 10px;vertical-align:top}
.svg-fig{margin:14px 0;padding:10px;background:#fff;border:1px solid var(--line);border-radius:8px;text-align:center}
.svg-fig svg{max-width:100%;height:auto}
.svg-fig figcaption{font-size:.82rem;color:#666;margin-top:6px}
.summary-box{background:var(--soft);border-radius:8px;padding:10px 14px;margin:10px 0}
ul,ol{padding-left:1.35em}
li{margin:4px 0}
code{background:var(--soft);padding:1px 5px;border-radius:4px;font-size:.88em}
footer{text-align:center;color:#78716c;margin-top:40px;font-size:.82rem}
@media print{.wrap{padding:0}.card{break-inside:avoid;box-shadow:none}}
`.trim();
  }

  return `
:root{--bg:#fafaf9;--fg:#1c1917;--muted:#57534e;--line:#e7e5e4;--accent:#0f766e;--head:#f5f5f4}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font-family:Georgia,'Times New Roman',serif;line-height:1.68}
.wrap{max-width:920px;margin:0 auto;padding:28px 18px 72px}
header{border-bottom:3px solid var(--accent);padding-bottom:14px;margin-bottom:24px}
header h1{font-size:1.75rem;line-height:1.25;margin:0 0 8px}
.meta{color:var(--muted);font-size:.92rem;font-family:ui-sans-serif,system-ui,sans-serif;margin:0}
.toc{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px 18px;margin:0 0 24px;font-family:ui-sans-serif,system-ui,sans-serif}
.toc h2{margin:0 0 10px;font-size:.98rem;color:var(--accent)}
.toc ol{margin:0;padding-left:1.35em;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:4px 18px;font-size:.88rem}
.toc a{color:var(--accent);text-decoration:none}
.toc a:hover{text-decoration:underline}
.card{background:#fff;border:1px solid var(--line);border-left:5px solid var(--accent);border-radius:10px;padding:18px 22px;margin:20px 0}
.card h2{font-size:1.25rem;margin:0 0 12px;color:var(--accent);border-bottom:1px solid var(--line);padding-bottom:6px}
.card h3{font-size:1.06rem;margin:18px 0 6px}
.card h4{font-size:.98rem;margin:12px 0 4px;color:var(--accent)}
p{margin:.65rem 0}
ul,ol{margin:.5rem 0 .9rem 1.35rem;padding:0}
li{margin:.3rem 0}
code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.85em;background:var(--head);padding:.1em .35em;border-radius:4px}
blockquote{border-left:3px solid var(--accent);margin:10px 0;padding:6px 14px;background:var(--head)}
.tablewrap{overflow-x:auto;margin:10px 0 14px}
table{border-collapse:collapse;width:100%;font-size:.92rem}
th,td{border:1px solid var(--line);padding:.48rem .68rem;text-align:left;vertical-align:top}
th{background:var(--head);font-family:ui-sans-serif,system-ui,sans-serif;font-size:.8rem;text-transform:uppercase;letter-spacing:.03em}
.svg-fig{margin:14px 0;padding:10px;background:#fff;border:1px solid var(--line);border-radius:8px;text-align:center}
.svg-fig svg{max-width:100%;height:auto}
.svg-fig figcaption{font-size:.82rem;color:var(--muted);margin-top:6px;font-family:ui-sans-serif,system-ui,sans-serif}
.summary-box{background:var(--head);border-radius:8px;padding:10px 14px;margin:10px 0;border:1px solid var(--line)}
footer{margin-top:40px;padding-top:12px;border-top:1px solid var(--line);color:var(--muted);font-size:.82rem;font-family:ui-sans-serif,system-ui,sans-serif;text-align:center}
@media print{.wrap{padding:0}.card{break-inside:avoid}}
`.trim();
}

function renderTopicSection(doc, index) {
  const heading = doc.topicTitle || doc.title || `Topic ${index + 1}`;
  const blocks = [];

  if (typeof doc.summary === "string" && doc.summary.trim() && !SCAFFOLD_RE.test(doc.summary)) {
    blocks.push(
      `<div class="summary-box"><strong>${doc.topicTitle ? "Summary" : "Overview"}:</strong> ${mdToHtml(doc.summary)}</div>`,
    );
  }

  if (Array.isArray(doc.notes)) {
    for (const note of doc.notes) {
      if (typeof note !== "string" || !note.trim() || SCAFFOLD_RE.test(note)) continue;
      blocks.push(mdToHtml(note));
    }
  }

  const listSections = [
    ["Key Points", doc.keyPoints],
    ["Important Notes & Exam Tips", [...(doc.importantNotes || []), ...(doc.examNotes || []), ...(doc.specialNotes || [])]],
    ["Worked Practice & Questions", [...(doc.practiceQuestions || []), ...(doc.practice || [])]],
  ];

  for (const [label, arr] of listSections) {
    if (!Array.isArray(arr) || arr.length === 0) continue;
    const cleanItems = arr
      .map(formatEntryValue)
      .filter((s) => s && s.trim() && !SCAFFOLD_RE.test(s));
    if (cleanItems.length === 0) continue;
    blocks.push(`<h3>${esc(label)}</h3>`);
    blocks.push("<ul>");
    for (const item of cleanItems) {
      blocks.push(`<li>${inline(item).replace(/\n+/g, "<br>")}</li>`);
    }
    blocks.push("</ul>");
  }

  if (doc.languageStudy && typeof doc.languageStudy === "object") {
    const ls = doc.languageStudy;
    if (typeof ls.overview === "string" && ls.overview.trim() && !SCAFFOLD_RE.test(ls.overview)) {
      blocks.push(`<h3>Language Study</h3><p>${inline(ls.overview)}</p>`);
    }
    if (Array.isArray(ls.dictionary) && ls.dictionary.length > 0) {
      const validDict = ls.dictionary.filter((d) => d && (d.term || d.word));
      if (validDict.length > 0) {
        blocks.push(
          '<div class="tablewrap"><table><thead><tr><th>Term</th><th>Meaning / Usage</th></tr></thead><tbody>',
        );
        for (const d of validDict) {
          const term = d.term || d.word || "";
          const meaning = d.meaning || d.definition || d.sense || d.usage || "";
          blocks.push(`<tr><td><strong>${esc(term)}</strong></td><td>${inline(meaning)}</td></tr>`);
        }
        blocks.push("</tbody></table></div>");
      }
    }
  }

  return {
    id: `topic-${index + 1}`,
    heading,
    html: `<article class="card" id="topic-${index + 1}">\n<h2>${esc(heading)}</h2>\n${blocks.join("\n")}\n</article>`,
  };
}

let generatedCount = 0;
for (const spec of SPECS) {
  if (!existsSync(spec.srcDir)) {
    throw new Error(`Missing source directory: ${spec.srcDir}`);
  }
  const allFiles = readdirSync(spec.srcDir)
    .filter((f) => f.endsWith(".json"))
    .sort();
  const filteredFiles = allFiles.filter((f) => {
    if (f.includes("--2.json") && allFiles.includes(f.replace("--2.json", ".json"))) {
      return false;
    }
    return spec.fileFilter ? spec.fileFilter(f) : true;
  });

  const sections = [];
  for (let idx = 0; idx < filteredFiles.length; idx++) {
    const file = filteredFiles[idx];
    const doc = JSON.parse(readFileSync(path.join(spec.srcDir, file), "utf8"));
    const rendered = renderTopicSection(doc, idx);
    if (rendered.html.length > 100) {
      sections.push(rendered);
    }
  }

  const tocTitle = spec.lang === "ne" ? "विषय सूची (पाठ र शीर्षकहरू)" : "Contents — Chapters & Topics";
  const tocItems = sections
    .map((s) => `<li><a href="#${s.id}">${esc(s.heading)}</a></li>`)
    .join("\n");

  const html = `<!DOCTYPE html>
<html lang="${spec.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(spec.title)}</title>
<style>${buildCss(spec.theme)}</style>
</head>
<body>
<div class="wrap">
<header>
<h1>${esc(spec.title)}</h1>
<p class="meta">${esc(spec.subtitle)}</p>
</header>
<nav class="toc" aria-label="Topics">
<h2>${esc(tocTitle)} (${sections.length})</h2>
<ol>
${tocItems}
</ol>
</nav>
${sections.map((s) => s.html).join("\n")}
<footer>${esc(spec.title)} · NEB Official Curriculum Aligned · Read in place</footer>
</div>
</body>
</html>
`;

  mkdirSync(path.dirname(spec.outFile), { recursive: true });
  writeFileSync(spec.outFile, html, "utf8");
  generatedCount++;
  console.log(
    `${spec.outFile}: ${sections.length} topics, ${Math.round(Buffer.byteLength(html) / 1024)} KB`,
  );
}

console.log(`Generated ${generatedCount} language unit solution HTML documents.`);
