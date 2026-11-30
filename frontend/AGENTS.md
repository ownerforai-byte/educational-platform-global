# AGENTS.md — Development Rules for This Project

## System Architecture

This is a monorepo educational platform for NEB (+2) students in Nepal.

- **Root**: `package.json` with workspaces
- **Frontend**: Next.js 16 (Turbopack), React 19, TypeScript, shadcn/ui, Tailwind
- **Backend**: Express + Supabase (API server)
- **Content**: JSON files under `content/notes/concepts/`
- **Syllabus**: Single source of truth in `frontend/lib/syllabus.ts`

## Critical Rules

### 0. HARDCODED AGENT BOUNDARIES: WHAT TO DO & WHAT TO AVOID
- 🛑 **WHAT TO AVOID:**
  - **DO NOT READ ALL FILES OR SCAN CONTENT DIRS.** Over 95% of the repository consists of repetitive content JSON files in `content/notes/concepts/**`. Mass reading burns context and credits.
  - Never explore content folders unless specifically ordered by the user for a single note.
  - Never guess routing or create unlinked routes.
- 🎯 **WHAT TO DO:**
  - Read ONLY `CORE_FILES.md` and the single targeted routing file (`frontend/lib/navigation.ts`, `frontend/lib/syllabus.ts`, or `frontend/lib/site-index.ts`).
  - Do only what is asked: create or edit the file and link it to its parent route/navigation.
  - Conclude with the **File Classification**: mark touched files as `[IMPORTANT CORE FILE]` or `[CONTENT FILE]`.

### 1. Syllabus Is the Single Source of Truth
`frontend/lib/syllabus.ts` contains ALL class/subject/unit/topic data. Every agent MUST read this file before adding any content. Never create content outside the syllabus structure.

### 2. Content Organization System (MANDATORY)
All notes, lessons, PYQs, and resources MUST follow the syllabus hierarchy:

```
content/notes/concepts/{classSlug}/{subjectSlug}/{unitSlug}/
  ├── concepts/     ← explanatory notes (one JSON per topic)
  ├── formula/      ← formula sheets
  ├── notes/        ← general fallback notes
  ├── pyqs/         ← previous year questions
  ├── sets/         ← problem sets
  ├── examples/     ← worked examples
  ├── mindmap/      ← concept map JSON
  └── rails/        ← home-rail knowledge cards, ONE file per unit (see §9)
```

### 3. Before Adding Any Content — Follow This Flow
1. Read `frontend/lib/syllabus.ts` to find the correct subject + unit
2. Match content to the most relevant syllabus topic by keyword overlap
3. Calculate relevance score (0-100%) — must be >30% to qualify
4. Create JSON with required fields: `title`, `unitSlug`, `topicSlug`, `topicTitle`, `relevance`, `notes`
5. Place file in correct unit directory under correct sub-folder
6. Run `npm run content:build` to regenerate mindmaps
7. If the unit's home-rail card is still a draft, fill it too (see §9) —
   the home page streams whatever is ready, no frontend edit needed

### 4. Never Do These Things
- ❌ Create files outside `content/notes/concepts/{class}/{subject}/{unit}/`
- ❌ Place content in arbitrary folders ("misc", "general", "other")
- ❌ Use arbitrary file names instead of `{pad}.{topic-slug}.json`
- ❌ Skip reading the syllabus before adding content
- ❌ Create duplicate units or reorder syllabus units

### 5. PDF / Raw Content Handling
When given PDFs or raw text:
1. Parse and identify subject + class level
2. Match against syllabus topics
3. Organize into proper unit/topic structure
4. Never dump raw content directly into the filesystem

### 6. Content Validation
Run validation before committing content:
```bash
# from the repo root:
node scripts/validate-content.mjs                               # parse every content/*.json (exit 1 on broken)
npm run check:schema                                            # strict Zod gate (corpus + built manifests)
node node_modules/tsx/dist/cli.mjs frontend/scripts/content/validate.ts --strict  # same gate, detailed report
```

### 7. Backend + Frontend Must Run Together
- Frontend: `cd frontend && npm run dev` (port 5173)
- Backend: `npm run dev:backend` (port 3000)
- API proxy: frontend proxies `/api/*` → `localhost:3000` (set `NEXT_PUBLIC_API_URL` in `frontend/.env.local`)

### 8. Adding New Routes
- Page routes go in `frontend/app/` (Next.js App Router)
- Shared components go in `frontend/components/`
- Feature modules go in `frontend/features/`

## Key Files
- `frontend/lib/syllabus.ts` — **ALL syllabus data** (DO NOT edit without approval)
- `frontend/features/mindmap/` — Mind map generation system
- `frontend/features/syllabus/` — Syllabus display components
- `content/notes/concepts/` — All course content (JSON format)
- `scripts/validate-content.mjs` — content JSON parser (exit 1 on broken files)
- `scripts/content-health-check.mjs` — BOM repair + `_index.json` completeness scan
- `frontend/scripts/content/validate.ts` — strict schema gate (corpus + built manifests)
- `frontend/lib/home-rails-corpus.ts` — rail-card reader (server-only) + readiness rules
- `frontend/scripts/content/home-rails.ts` — rail scaffold + `--check`

### 9. Home Rail Cards (`rails/`) — How Any Agent Adds Slides to the Home Page
The six home-page subject rails stream one card per syllabus unit. Those cards
are DATA, not code — any agent adds them without touching the frontend:
1. Find the unit's canonical file:
   `content/visuals/rails/<class-11|class-12>/<subject>/<unit>/<unit>.rail.json`.
   Generated topic extras use `<unit>--NN-slug.rail.json`. English and Nepali
   canonical cards are regenerated from validated concept records with
   `npx tsx frontend/scripts/content/topic-rails.ts --subject=english|nepali --write`;
   do not replace their language rows with STEM labels. Class 12 cards carry a
   `· Class 12` tag chip and stream after the Class 11 cards; a rail's Class 12
   teaser retires once that rail has any ready Class 12 card.
2. Fill the 9 canonical rows in order. STEM uses Concept, Formula
   (`kind: "formula"`), Conditions, Special cases, Solved, Limitation,
   Derivation, Shortcut, Board question. English uses Overview, Key idea,
   Context and distinctions, Forms and features, Worked example,
   Interpretation notes, Step-by-step analysis, Writing guidance, Practice
   question. Nepali uses पाठको सार, मूल विचार, प्रसङ्ग र भिन्नता, साहित्यिक रूप
   र विशेषता, हल गरिएको उदाहरण, व्याख्यात्मक टिप्पणी, क्रमबद्ध विश्लेषण,
   लेखन मार्गदर्शन, अभ्यास प्रश्न. Language cards must not fall back to
   formulas, exam shortcuts or “points to remember”; use the subject's real
   literature, grammar, writing, speaking and cultural forms. Markdown +
   LaTeX in `$...$` is allowed where the content genuinely needs it.
3. Keep `card.tag` short (unit chip), `card.title` the anchor concept,
   `card.href` a route that already ships, `card.icon` one name from
   `HOME_RAIL_ICONS` (`frontend/lib/home-subject-slides.ts`), `card.statKey`
   as `pyq:<subject>`. Set `source: "web:<host>"` when the row came from the
   web instead of the platform corpus.
4. Flip `draft` to `false` and run `npx tsx frontend/scripts/content/home-rails.ts --check`.
   Rules: `draft: true`, any row starting with `TODO`, or a missing row keeps
   the card OFF the rail (reported as `draft`, never a gate failure). Broken
   JSON or a wrong `schema` fails `--check`.
5. Extra cards for a unit go in `<unit>--<kebab>.rail.json` (same schema);
   they stream after the canonical card, before the Class 12 teaser.
6. A row may carry a DIAGRAM: add `figure: { "svg": "<svg …>…</svg>",
   "caption": "…" }` to that row. The drawing renders in the rectangular
   `.rail-figure` box immediately under that row's own text, so it lands at the
   conceptual place it explains — Concept, Formula, Derivation, Special cases,
   wherever the card attached it. `svg` must be ONE complete `<svg>…</svg>`
   block (≤40 kB, ≤900 elements) and it goes through the same guard as note
   figures (`lib/content/visuals.ts`): no `<script>`/`<style>`/`<defs>`/
   gradients/markers/`<use>`/external fetches/`url(#…)`/inline `on*=`; arrowheads
   are `<polygon>`s and shading is translucent flat fill. An unusable drawing is
   skipped (the row still prints its text), never drawn half-stripped — and
   `--check` reports a figure that is not a non-empty string. Diagram-led extra
   cards are named `<unit>--diagram.rail.json`; the curated cards' drawings live
   in `lib/rail-diagrams.ts`.
7. The rails themselves are swipable — a slow drag scrubs the stream, a quick
   flick steps exactly one card (swipe left = next, right = previous), and a
   hand-swiped rail HOLDS its place, continuing its cycle only after 3 s with no
   interaction AND a click outside that rail's area (or its Pause switch, which
   overrides both). Motion math lives in `lib/rail-motion.ts`. Cards need no
   change for any of this.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
