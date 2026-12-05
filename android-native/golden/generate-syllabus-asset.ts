/**
 * Lower-grade syllabus asset generator — run with:
 *   npx tsx --tsconfig android-native/golden/tsconfig.json android-native/golden/generate-syllabus-asset.ts
 * (from the repo root).
 *
 * The native class hubs for classes 6–10 cannot read their tree from
 * /api/mobile/syllabus: the website serves those grades from the STATIC
 * syllabus module (frontend/lib/core/syllabus.ts → SYLLABUS), and the
 * production database only carries classes 11–12. This script executes the
 * REAL website syllabus and writes the classes 6–10 slice to the bundled JVM
 * resource `app/src/main/resources/syllabus/lower-grades.json`, which
 * LowerGradeSyllabus.kt reads (resources, not assets, so the pure-Kotlin
 * loader works in JVM unit tests without a Context). Regenerate after any
 * web-side syllabus edit: adding in one means adding in both.
 */
import * as fs from "node:fs";
import * as path from "node:path";

import { SYLLABUS } from "@/lib/core/syllabus";

const LOWER_GRADE_SLUGS = [
  "class-6-notes",
  "class-7-notes",
  "class-8-notes",
  "class-9-notes",
  "class-10-notes",
];

const OUT = path.join(
  import.meta.dirname ?? ".",
  "..",
  "app",
  "src",
  "main",
  "resources",
  "syllabus",
);

const classes = SYLLABUS.filter((c) => LOWER_GRADE_SLUGS.includes(c.slug)).map((c) => ({
  slug: c.slug,
  name: c.name,
  description: c.description ?? null,
  subjects: c.subjects.map((s) => ({
    slug: s.slug,
    name: s.name,
    description: s.description,
    units: s.units.map((u) => ({
      id: u.id,
      title: u.title,
      topics: u.topics,
      hours: u.hours ?? null,
      introducedIn: u.introducedIn ?? null,
    })),
  })),
}));

fs.mkdirSync(OUT, { recursive: true });
const payload = { source: "frontend/lib/core/syllabus.ts", classes };
const file = path.join(OUT, "lower-grades.json");
fs.writeFileSync(file, JSON.stringify(payload));
console.log(
  `wrote ${file} (${Buffer.byteLength(JSON.stringify(payload))} B, ${classes.length} classes, ` +
    `${classes.reduce((n, c) => n + c.subjects.length, 0)} subjects)`,
);
