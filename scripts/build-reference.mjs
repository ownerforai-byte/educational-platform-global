import { readFileSync, existsSync, writeFileSync } from 'node:fs';

const ROOT = process.cwd();
const GRAPH_PATH = `${ROOT}/graphify-out/graph.json`;

const STALE = /(backup|journal|\.tmp|node_modules|\.next|out\/|dist\/|build\/)/;

/** Parse "L123" or "L45-67" into {start,end}. */
function parseLoc(loc) {
  if (!loc) return { start: null, end: null };
  const m = String(loc).match(/L(\d+)(?:-(\d+))?/);
  if (!m) return { start: null, end: null };
  return { start: Number(m[1]), end: m[2] ? Number(m[2]) : null };
}

/** Dedup reference entries by file:location:relation. */
function dedupRefs(entries) {
  const seen = new Set();
  const out = [];
  for (const e of entries) {
    const key = `${e.file}|${e.loc}|${e.relation}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e);
  }
  return out;
}

function main() {
  const args = process.argv.slice(2);
  let targetFiles = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--files' && args[i + 1]) {
      targetFiles = args[i + 1].split(',').map(s => s.trim()).filter(Boolean);
      i++;
    }
  }
  if (targetFiles.length === 0) {
    console.error('Usage: node scripts/build-reference.mjs --files path1,path2');
    process.exit(1);
  }

  if (!existsSync(GRAPH_PATH)) {
    console.error(`graph.json not found at ${GRAPH_PATH}. Run: graphify update .`);
    process.exit(1);
  }
  const g = JSON.parse(readFileSync(GRAPH_PATH, 'utf8'));

  // Index nodes by source_file.
  const byFile = new Map();
  for (const n of g.nodes) {
    if (!n.source_file) continue;
    if (!byFile.has(n.source_file)) byFile.set(n.source_file, []);
    byFile.get(n.source_file).push(n);
  }

  // Index links by symbol id (source or target) → list of {file, loc, relation, confidence}.
  const linksBySymbol = new Map();
  for (const l of g.links) {
    const entry = { file: l.source_file, loc: parseLoc(l.source_location), relation: l.relation || 'related', confidence: l.confidence || 'EXTRACTED' };
    if (!entry.file || entry.loc.start == null) continue;
    for (const sid of [l.source, l.target]) {
      if (!sid) continue;
      if (!linksBySymbol.has(sid)) linksBySymbol.set(sid, []);
      linksBySymbol.get(sid).push(entry);
    }
  }

  // Build per-file symbol data: {file: [{label,kind,start,end,id}]}.
  const fileData = new Map();
  let grandUnique = 0;
  const globalIndex = []; // {label, file, line, kind, id}

  for (const file of targetFiles) {
    fileData.set(file, []);
    const symbols = (byFile.get(file) || []).filter(n => !STALE.test(file));

    const fileText = existsSync(`${ROOT}/${file}`) ? readFileSync(`${ROOT}/${file}`, 'utf8') : '';
    const totalLines = fileText ? fileText.split('\n').length : null;
    const sorted = symbols
      .map(n => ({ ...n, loc: parseLoc(n.source_location) }))
      .filter(s => s.loc.start != null)
      .sort((a, b) => a.loc.start - b.loc.start);

    for (let i = 0; i < sorted.length; i++) {
      const s = sorted[i];
      const next = sorted[i + 1];
      let end = next ? next.loc.start - 1 : (totalLines ?? s.loc.start);
      if (end < s.loc.start) end = s.loc.start;
      const kind = s._callable_class ? 'class' : s._callable ? 'function' : 'file';
      fileData.get(file).push({ label: s.label, kind, start: s.loc.start, end, id: s.id });
      globalIndex.push({ label: s.label, file, line: s.loc.start, kind, id: s.id });
    }
    grandUnique += sorted.length;
  }

  // Sort global index by label for quick lookup.
  globalIndex.sort((a, b) => a.label.localeCompare(b.label));

  let md = `# REFERENCE_FILE — Code Symbol & Cross-Reference Catalog\n\n`;
  md += `Generated from \`graphify-out/graph.json\` (${g.nodes.length} symbols, ${g.links.length} links).\n`;
  md += `Regenerate: \`node scripts/build-reference.mjs --files <path1>,<path2>\`\n`;
  md += `Rule: update this file after every audit/edit (see AGENTS.md "Reference File Rule").\n\n`;
  md += `---\n\n`;

  /* ---------- 1. QUICK SYMBOL LOOKUP (agent time/token saver) ---------- */
  md += `## 🔍 Quick Symbol Lookup (definition location)\n`;
  md += `Find where any symbol is defined: \`symbol → file:L#\`. Sorted alphabetically.\n\n`;
  md += `| Symbol | Kind | Defined at |\n|---|---|---|\n`;
  for (const s of globalIndex) {
    md += `| \`${s.label}\` | ${s.kind} | \`${s.file}:L${s.line}\` |\n`;
  }
  md += `\n---\n\n`;

  /* ---------- 2. PER-FILE LAYOUT ---------- */
  md += `## 📁 Per-File Symbol Layout (start–end lines)\n\n`;
  for (const file of targetFiles) {
    const syms = fileData.get(file) || [];
    md += `### \`${file}\` — ${syms.length} symbols\n`;
    md += `| Symbol | Kind | Lines |\n|---|---|---|\n`;
    for (const s of syms) {
      md += `| \`${s.label}\` | ${s.kind} | L${s.start}–L${s.end} |\n`;
    }
    md += '\n';
  }
  md += `---\n\n`;

  /* ---------- 3. CROSS-REFERENCE / IMPACT INDEX ---------- */
  md += `## 🔗 Cross-References (where each symbol is used — blast radius)\n`;
  md += `For each symbol: definition → all places that reference/call/import it.\n`;
  md += `Format: \`symbol (file:L#)\` → \`file:L# (relation)\`, ...\n\n`;

  let anyRefs = false;
  for (const file of targetFiles) {
    const syms = fileData.get(file) || [];
    for (const s of syms) {
      const raw = linksBySymbol.get(s.id) || [];
      const refs = [];
      for (const e of raw) {
        if (STALE.test(e.file)) continue;
        // Drop same-file import noise.
        if (e.relation === 'imports' && e.file === file) continue;
        refs.push({ file: e.file, loc: `L${e.loc.start}`, relation: e.relation, confidence: e.confidence });
      }
      const uniq = dedupRefs(refs);
      if (uniq.length === 0) continue;
      anyRefs = true;
      const refStr = uniq.map(r => `\`${r.file}:${r.loc}\` (${r.relation})`).join(', ');
      md += `- \`${s.label}\` (\`${file}:L${s.start}\`) → ${refStr}\n`;
    }
  }
  if (!anyRefs) md += `(no cross-references found in the graph for these files)\n`;
  md += `\n---\n\n`;

  /* ---------- 4. SUMMARY ---------- */
  md += `## Summary\n\n`;
  md += `- Files cataloged: ${targetFiles.length}\n`;
  md += `- Unique symbols: ${grandUnique}\n`;
  md += `- Quick lookup: ${globalIndex.length} symbols indexed above.\n`;
  md += `- Source: \`graphify-out/graph.json\` (rebuild with \`graphify update .\`)\n\n`;

  const outPath = `${ROOT}/REFERENCE_FILE.md`;
  writeFileSync(outPath, md, 'utf8');
  console.log(`Wrote ${outPath} — ${targetFiles.length} files, ${grandUnique} unique symbols, ${globalIndex.length} lookup entries.`);
}

main();
