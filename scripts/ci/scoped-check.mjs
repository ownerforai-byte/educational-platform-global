#!/usr/bin/env node
/**
 * scoped-check — run ONLY the checks that matter for what you changed.
 *
 *   node scripts/scoped-check.mjs           # checks scoped to your dirty+unpushed files
 *   node scripts/scoped-check.mjs --all     # full gate (run before pushing main)
 *
 * Areas:
 *   content   -> JSON parse validation of every file under content/      (~1-3s)
 *   frontend  -> tsc --noEmit + only the tests your edits affect (~30-60s;
 *                `--all` keeps the 3 content/note test files)
 *   backend   -> tsc --noEmit + only the tests your edits affect (~30-60s;
 *                `--all` runs the full backend vitest)
 *   mindmap   -> depth-pack coverage                                    (~1-5s)
 *   visuals   -> every branch/schematic is about its own topic           (~10-30s)
 *
 * Exit code is non-zero if any selected check fails.
 */
import { execSync, spawnSync } from "node:child_process";
import path from "node:path";

// Vitest 4.1.x on Windows keys Node's ESM registry by URL string. `cd /d c:\…`
// (lowercase drive) loads vitest as file:///c:/… while Vite externalizes
// file:///C:/… — two @vitest/runner singletons, so describe() crashes with
// "Cannot read properties of undefined (reading 'config')". Uppercase the
// drive before any vitest child runs. See vitest#10692 / vitest#10843.
if (process.platform === "win32") {
  const cwd = process.cwd();
  const m = /^([a-z]):\\/.exec(cwd);
  if (m) {
    process.chdir(`${m[1].toUpperCase()}:${cwd.slice(2)}`);
  }
}

const ALL = process.argv.includes("--all");

function git(...args) {
  // trimEnd only: `git status --porcelain` lines start with a space (" M x")
  // that trim() would eat, shifting the slice(3) filename parse.
  return execSync(`git ${args.join(" ")}`, { encoding: "utf8" }).trimEnd();
}

// Windows cannot spawn `npx`/`npm` without a shell.
const WIN = process.platform === "win32";
const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { shell: WIN, ...opts });

function changedFiles() {
  if (ALL) return null; // null => every area
  // worktree changes + commits not yet on the base ref (default origin/main,
  // overridable with SCOPED_CHECK_BASE so a worktree sandbox can scope to its
  // own branch tip instead of the main integration's full unpushed set).
  const base = process.env.SCOPED_CHECK_BASE ?? "origin/main";
  const out = git("status", "--porcelain", "--untracked-files=all")
    .split("\n")
    .filter(Boolean)
    .map((l) => l.slice(3));
  let diff = "";
  try {
    diff = git("diff", "--name-only", `${base}...HEAD`);
  } catch {
    /* no base ref yet */
  }
  // `diff` is a multi-line string: split it into lines before spreading —
  // `...diff` alone would spread it character-by-character.
  return new Set([...out, ...diff.split("\n")].filter(Boolean));
}

function areasFor(files) {
  if (files === null)
    return [
      "content",
      "frontend",
      "backend",
      "contentScopes",
      "mindmap",
      "visuals",
      "labManifest",
      "nativeParity",
      "nebAssets",
      "conceptHd",
    ];
  const a = new Set();
  for (const f of files) {
    if (f.startsWith("content/")) a.add("content");
    else if (f.startsWith("frontend/")) a.add("frontend");
    else if (f.startsWith("backend/")) a.add("backend");
    // Parity gate (parity plan §0.3 task 1): native code, or the web nav
    // registry the parity ledger is built from, changed → re-check parity.
    else if (f.startsWith("android-native/")) a.add("nativeParity");
    else if (
      f === "frontend/lib/core/navigation.ts" ||
      f === "frontend/lib/core/site-index.ts"
    )
      a.add("nativeParity");
  }
  // The canonical NEB Class 11 notes and their Android asset shards must stay in sync.
  if (
    [...files].some(
      (f) =>
        f.startsWith("content/notes/neb/") ||
        f.startsWith("android-native/app/src/main/assets/neb/"),
    )
  ) {
    a.add("nebAssets");
  }
  // The gates always run when note content or mindmap data is in play.
  if ([...files].some((f) => f.startsWith("content/notes/concepts/class-11/"))) a.add("conceptHd");
  if (a.has("content")) a.add("contentScopes");
  if (a.has("content") || a.has("frontend")) {
    a.add("mindmap");
    a.add("visuals");
    a.add("labManifest");
  }
  return [...a];
}

const runners = {
  content: {
    label: "content JSON validation",
    run() {
      const snippet = [
        "const fs=require('fs'),p=require('path');let bad=0,n=0;",
        "(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=p.join(d,e.name);",
        "if(e.isDirectory()){w(f)}else if(f.endsWith('.json')){n++;",
        "try{JSON.parse(fs.readFileSync(f,'utf8'))}catch(err){bad++;console.log('BROKEN:',f,String(err).slice(0,90))}}}})('content');",
        "console.log('content JSON: '+n+' files, '+bad+' broken');process.exit(bad?1:0);",
      ].join("\n");
      const r = spawnSync(process.execPath, ["-e", snippet], { stdio: "inherit" });
      return r.status ?? 1;
    },
  },
  frontend: {
    label: ALL
      ? "frontend typecheck + content tests (full gate)"
      : "frontend typecheck + affected tests",
    run() {
      const t = (() => {
        spawnSync(process.execPath, ["scripts/bump-deploy-version.mjs"], {
          cwd: "frontend",
          stdio: "inherit",
        });
        return run("npx", ["tsc", "--noEmit"], { cwd: "frontend", stdio: "inherit" });
      })();
      if (t.status !== 0) return t.status ?? 1;
      // Scoped edits run ONLY the tests their changes affect (import scan +
      // name convention — see scripts/test-affected.mjs). The full gate keeps
      // the fixed content/note list.
      if (!ALL) {
        const a = spawnSync(
          process.execPath,
          ["scripts/ci/test-affected.mjs", "--workspace", "frontend"],
          {
            stdio: "inherit",
          },
        );
        return a.status ?? 1;
      }
      const v = run(
        "npm",
        [
          "run",
          "test:run",
          "--",
          "--pool=threads",
          "tests/lib/content-coverage.test.ts",
          "tests/lib/content/pipeline.test.ts",
          "tests/lib/note-routes.test.ts",
        ],
        { cwd: "frontend", stdio: "inherit" },
      );
      return v.status ?? 1;
    },
  },
  backend: {
    label: ALL ? "backend typecheck + tests (full gate)" : "backend typecheck + affected tests",
    run() {
      const t = run("npx", ["tsc", "--noEmit"], { cwd: "backend", stdio: "inherit" });
      if (t.status !== 0) return t.status ?? 1;
      const boundary = spawnSync(process.execPath, ["scripts/ci/boundary-check.mjs"], {
        stdio: "inherit",
      });
      if (boundary.status !== 0) return boundary.status ?? 1;
      if (!ALL) {
        const a = spawnSync(
          process.execPath,
          ["scripts/ci/test-affected.mjs", "--workspace", "backend"],
          {
            stdio: "inherit",
          },
        );
        return a.status ?? 1;
      }
      const v = run("npm", ["run", "test:run", "--", "--pool=threads"], {
        cwd: "backend",
        stdio: "inherit",
      });
      return v.status ?? 1;
    },
  },
  // The empty-scope gate. Runs whenever note content is touched, so a
  // template-filled file can never be added to a unit that was already
  // authored, and the global placeholder count can never creep upward.
  // Shrinking the count always passes.
  contentScopes: {
    label: "empty-scope gate (placeholder count must not rise)",
    run() {
      // spawnSync directly (no shell) — see the mindmap runner note.
      const v = spawnSync(
        process.execPath,
        ["scripts/audit/audit-empty-scopes.mjs", "--strict"],
        {
          stdio: "inherit",
        },
      );
      return v.status ?? 1;
    },
  },
  // Mindmap depth packs: leaf ids must exist and all four depth fields filled.
  mindmap: {
    label: "mindmap depth pack coverage",
    run() {
      // spawnSync directly (no shell): process.execPath contains spaces on
      // Windows ("C:\\Program Files\\nodejs\\node.exe") and a shell would split it.
      const v = spawnSync(process.execPath, ["scripts/enrichment/mindmap-validate.mjs"], {
        stdio: "inherit",
      });
      return v.status ?? 1;
    },
  },
  // Branch + schematic topicality: every unit tree and every topic drawing must
  // be about its OWN topic, with content traceable to its own sources. Exits
  // non-zero on any high finding, so a keyword guess or a shared fallback that
  // creeps back in fails the gate instead of shipping silently.
  visuals: {
    label: "branch + schematic topicality (visual audit)",
    run() {
      const tsx = ["..", "node_modules", "tsx", "dist", "cli.mjs"].join("/");
      // spawnSync directly (no shell) — see the mindmap runner note.
      const v = spawnSync(process.execPath, [tsx, "scripts/audit-visuals.ts"], {
        cwd: "frontend",
        stdio: "inherit",
      });
      return v.status ?? 1;
    },
  },
  // 3D activity manifest: every activity must sit on an exact syllabus topic and
  // point at a renderer that exists and is wired into the lazy loader. This is
  // the Phase 2 orphan/parity gate from plan.md ("One 3D System for All
  // Subjects"), so a hand-added visual cannot drift off-curriculum silently.
  labManifest: {
    label: "3D activity manifest (syllabus placement + renderer wiring)",
    run() {
      const tsx = ["..", "node_modules", "tsx", "dist", "cli.mjs"].join("/");
      // spawnSync directly (no shell) — see the mindmap runner note.
      const v = spawnSync(
        process.execPath,
        [tsx, "scripts/lab-manifest-coverage.ts", "--check"],
        { cwd: "frontend", stdio: "inherit" },
      );
      return v.status ?? 1;
    },
  },
  // Native parity: every website section must have a native route (live or
  // stub). Fails on any MISSING section or a broken WebParity registry.
  nativeParity: {
    label: "native parity check (web sections ↔ native routes)",
    run() {
      const r = spawnSync(process.execPath, ["scripts/ci/native-parity-check.mjs"], {
        stdio: "inherit",
      });
      return r.status ?? 1;
    },
  },
  nebAssets: {
    label: "NEB Class 11 native asset drift gate",
    run() {
      const r = spawnSync(process.execPath, ["content-tools/build-neb-native-assets.mjs", "--check"], {
        stdio: "inherit",
      });
      return r.status ?? 1;
    },
  },
  conceptHd: {
    label: "Class 11 high-definition concept enrichment gate",
    run() {
      const cwd = process.cwd();
      const r = spawnSync(
        path.join(cwd, "node_modules", ".bin", "tsx"),
        [path.join(cwd, "content-tools", "enrich-class11-concepts-hd.mjs"), "--check"],
        { stdio: "inherit", cwd: path.join(cwd, "frontend") },
      );
      return r.status ?? 1;
    },
  },
};

const areas = areasFor(changedFiles());
if (areas.length === 0) {
  console.log(
    "No changes detected in content/, frontend/, backend/ or android-native/ — nothing to check.",
  );
  process.exit(0);
}

console.log(`Scoped check: ${areas.join(", ")}${ALL ? " (full gate)" : ""}\n`);
let failed = 0;
for (const a of areas) {
  console.log(`--- [${a}] ${runners[a].label}`);
  const code = runners[a].run();
  if (code !== 0) {
    failed++;
    console.log(`--- [${a}] FAILED (exit ${code})\n`);
  } else {
    console.log(`--- [${a}] ok\n`);
  }
}
process.exit(failed ? 1 : 0);
