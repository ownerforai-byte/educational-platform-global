/**
 * Copies every JSON data file from src/ into dist/ after tsc.
 *
 * tsc compiles TypeScript only, so the catalog payloads the routes read at
 * request time (src/api/mobile/data/*.json, AI prompt data, …) were missing
 * from dist and every corpus catalog answered 500 on the deployed function.
 * Same relative path, so the routes' fileURLToPath-based lookups keep working.
 */
import { cpSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { join, relative, dirname } from "node:path";

const root = process.cwd();
const src = join(root, "src");
const dist = join(root, "dist");

function walk(dir) {
  const found = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) found.push(...walk(full));
    else if (entry.endsWith(".json")) found.push(full);
  }
  return found;
}

let copied = 0;
for (const file of walk(src)) {
  const target = join(dist, relative(src, file));
  mkdirSync(dirname(target), { recursive: true });
  cpSync(file, target);
  copied += 1;
}
console.log(`[copy-src-json] copied ${copied} JSON data file(s) into dist/`);
