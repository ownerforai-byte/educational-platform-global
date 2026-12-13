import { existsSync, statSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const DIST_DIR = path.resolve(process.argv[2] ?? path.join(process.cwd(), "dist"));
const EXTS = new Set([".js", ".mjs", ".cjs", ".json"]);

function needsExtension(spec) {
  if (!spec.startsWith("./") && !spec.startsWith("../")) return false;
  const base = spec.split("/").pop() ?? "";
  return ![...EXTS].some((ext) => base.endsWith(ext));
}

function isFile(filePath) {
  return existsSync(filePath) && statSync(filePath).isFile();
}

function resolveImportSuffix(fromFile, specifier) {
  const resolved = path.resolve(path.dirname(fromFile), specifier);
  if (isFile(`${resolved}.js`)) return ".js";
  if (isFile(path.join(resolved, "index.js"))) return "/index.js";
  return ".js";
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (entry.isFile() && entry.name.endsWith(".js")) files.push(full);
  }
  return files;
}

let patched = 0;
for (const file of await walk(DIST_DIR)) {
  const original = await readFile(file, "utf-8");
  const updated = original.replace(
    /(from\s+|import\s*\(\s*|import\s+)(['"])(\.\.?\/[^'"]+)\2/g,
    (match, prefix, quote, specifier) => {
      if (!needsExtension(specifier)) return match;
      patched += 1;
      const suffix = resolveImportSuffix(file, specifier);
      return `${prefix}${quote}${specifier}${suffix}${quote}`;
    }
  );
  if (updated !== original) await writeFile(file, updated, "utf-8");
}
console.log(`fix-esm-imports: appended extensions to ${patched} relative import(s) in ${DIST_DIR}`);
