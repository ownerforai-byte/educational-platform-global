import { readFileSync } from "fs";

const raw = readFileSync("frontend/public/data/content/manifest.json", "utf-8");
const manifest = JSON.parse(raw);
console.log("total entries:", manifest.length);

const mm = manifest.filter((e) => typeof e.path === "string" && e.path.startsWith("visuals/mindmaps/"));
console.log("mindmap entries:", mm.length);

let withRoot = 0, rootEmptyLabel = 0, noRoot = 0;
const sample = [];
for (const e of mm) {
  const root = e.data?.root ?? null;
  if (!root) { noRoot++; continue; }
  if (typeof root.label === "string" && root.label.length > 0) {
    withRoot++;
    if (sample.length < 3) sample.push({ path: e.path, label: root.label, kids: root.children?.length ?? 0 });
  } else rootEmptyLabel++;
}
console.log("with valid root:", withRoot, "| empty-label root:", rootEmptyLabel, "| no root:", noRoot);
console.log("sample:", JSON.stringify(sample, null, 1));

// path shape check (coords requires class/subject[/unit]/file.json)
let shapeOk = 0;
for (const e of mm) {
  const parts = e.path.slice("visuals/mindmaps/".length).split("/").filter(Boolean);
  if (parts.length >= 3 && parts[parts.length - 1].endsWith(".json")) shapeOk++;
}
console.log("shape-ok:", shapeOk);