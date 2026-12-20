const fs = require('fs');
const path = require('path');

// 1) syllabus units per class/subject (source of truth: frontend/lib/core/syllabus.ts)
const src = fs.readFileSync('frontend/lib/core/syllabus.ts', 'utf8');
function sliceBalanced(text, startIdx) {
  const open = text[startIdx];
  const close = open === '[' ? ']' : open === '{' ? '}' : null;
  if (!close) return null;
  let depth = 0, inStr = null, esc = false;
  for (let i = startIdx; i < text.length; i++) {
    const ch = text[i];
    if (esc) { esc = false; continue; }
    if (inStr) { if (ch === '\\') esc = true; else if (ch === inStr) inStr = null; continue; }
    if (ch === '"' || ch === "'" || ch === '`') { inStr = ch; continue; }
    if (ch === open) depth++;
    else if (ch === close) { depth--; if (depth === 0) return text.slice(startIdx, i + 1); }
  }
  return null;
}
// find subject keys and their unit slug arrays: look for patterns like  physics: [ ... ]
const syllabus = {}; // class -> subject -> [unitSlugs]
for (const cls of ['class-11', 'class-12']) {
  const clsIdx = src.indexOf(`"${cls}"`);
  if (clsIdx < 0) { console.error('class not found', cls); process.exit(1); }
  const braceStart = src.indexOf('{', clsIdx);
  const clsBlock = sliceBalanced(src, braceStart);
  if (!clsBlock) { console.error('no class block', cls); process.exit(1); }
  syllabus[cls] = {};
  const subjRe = /(\w+)\s*:\s*\[/g;
  let m;
  while ((m = subjRe.exec(clsBlock))) {
    const arrStart = clsBlock.indexOf('[', m.index);
    const arr = sliceBalanced(clsBlock, arrStart);
    if (!arr) continue;
    const slugs = [...arr.matchAll(/slug\s*:\s*"([^"]+)"/g)].map(x => x[1]);
    const titles = [...arr.matchAll(/title\s*:\s*"([^"]+)"/g)].map(x => x[1]);
    if (slugs.length) syllabus[cls][m[1]] = { slugs, titles };
  }
}
fs.writeFileSync('.perch/syllabus-units.json', JSON.stringify(syllabus, null, 1));
for (const cls of Object.keys(syllabus)) {
  for (const [subj, v] of Object.entries(syllabus[cls])) {
    console.log(cls, subj, v.slugs.length);
  }
}
