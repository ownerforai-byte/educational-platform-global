# Mobile API — Visual mindmaps (mobile-v1)

**Owner:** Wave 3 cluster E (account & aggregation + exam hub) · **Status:** live contract
**Rule:** additive only. These endpoints REUSE the website's generated content
manifest (`frontend/public/data/content/manifest.json`, built from `content/`).
The mind-map trees are **PRE-BUILT inline** (`data.root` = `{ id, label, children }`)
exactly as the website's mindmap system reads them
(`frontend/features/mindmap/queries.ts` → `buildImportedMindmaps`). **No tree
builder is ported or run server-side** — the native client assembles the returned
tree client-side (fold/unfold, pan/zoom), matching `MindmapInterface`.

## Access tier (mirrors the website exactly)

The website registers `/mindmap` at `minLevel: "plus"`
(`frontend/lib/core/navigation.ts`). Both mobile routes sit behind
`requireAuth` + `requireTier("plus")` — the same pair the PYQ/formula mobile
routes use. Unauthenticated → 401; below-plus → 403. Auth-gated responses are
never publicly CDN-cached (`Cache-Control: private, no-store`).

## Endpoints

### `GET /api/mobile/mindmaps?class=&subject=&unit=&limit=&cursor=`

Cursor-paginated catalog of the pre-built mind-map corpus
(`visuals/mindmaps/**` in the shared manifest). Only entries carrying a valid
inline `root` (non-empty label) are surfaced — a map without a root would need
the syllabus builder, which is explicitly out of scope.

| Param | Meaning |
|---|---|
| `class` | class dir filter: `class-11` / `class-12` |
| `subject` | subject slug filter (e.g. `physics`) |
| `unit` | unit slug filter (e.g. `heat-and-temperature`) |
| `limit` / `cursor` | shared mobile pagination (`limit` clamped to 50) |

```json
{
  "ok": true,
  "data": {
    "items": [
      {
        "id": "visuals/mindmaps/class-11/physics/heat-and-temperature/_unit-heat-and-temperature.json",
        "class": "class-11",
        "subject": "physics",
        "unit": "heat-and-temperature",
        "title": "Heat and Temperature",
        "topicSlug": null,
        "source": "generated",
        "nodeCount": 4
      }
    ],
    "nextCursor": "eyJhbmNob3IiOiIyMCJ9"
  }
}
```

- `unit` is `null` for subject-level files (no unit segment in the path).
- `topicSlug` is `null` for unit-level maps (`_unit-…json`); topic maps
  (`NN-…json`) carry their topic slug.
- `nodeCount` counts every node in the pre-built tree (root included).
- Rows are sorted by `id` (path) — deterministic, so the index-anchor cursor is
  stable between deploys.

### `GET /api/mobile/mindmaps/file?path=visuals/mindmaps/…`

One map's FULL pre-built tree — the detail payload the native canvas assembles.

```json
{
  "ok": true,
  "data": {
    "path": "visuals/mindmaps/class-11/physics/heat-and-temperature/_unit-heat-and-temperature.json",
    "title": "Heat and Temperature",
    "source": "generated",
    "root": {
      "id": "unit-heat",
      "label": "Heat and Temperature",
      "children": [
        { "id": "b1", "label": "Temperature", "children": [{ "id": "b1a", "label": "Thermometers" }] },
        { "id": "b2", "label": "Heat Transfer" }
      ]
    }
  }
}
```

`path` must start with `visuals/mindmaps/`, end with `.json`, and contain no
traversal — anything else is `400 BAD_PATH`. A validated path whose file has no
pre-built `root` is `404 NO_TREE`.

## Native client-side assembly (no algorithm port of a tree builder)

The native `/mindmap` screen groups catalog rows by subject → unit, fetches the
selected map's `root`, and renders it with the website's layout rules
(`frontend/features/mindmap/components/mindmap-interface.tsx`): word-wrapped
labels, horizontal tree (child x = parent x + 220), branch-isolated colors,
progressive disclosure (fold at depth), pan/zoom (scale 0.2–4) and fit-to-screen.
This is a layout/render pass over the PRE-BUILT tree — not the syllabus tree
builder (`topic-map-builder.ts`), which is deliberately NOT ported.

## Pagination convention

Unchanged from `docs/api/mobile-syllabus-notes.md`: `?limit=&cursor=`, `limit`
clamped to 50, cursor opaque (base64url `{anchor}` = next list index),
`nextCursor: null` ends the list. Reference: `backend/src/api/mobile/pagination.ts`.

## Contracts & tests

| Artifact | Path |
|---|---|
| Zod schemas | `backend/src/api/mobile/cluster-e-schemas.ts` (`mobileMindmap*`) — additive; orchestrator may consolidate into `contracts/public-schemas.ts` |
| Shared manifest reader | `backend/src/api/mobile/manifest.ts` (`mindmapRootOf`, additive `data.root`) |
| Routes | `backend/src/api/mobile/mindmaps.ts` |
| Integration tests | `backend/tests/integration/mobile-mindmaps.test.ts` (fixture manifest under `tests/fixtures/mobile/mindmaps/`) |

## Mount (orchestrator applies)

```ts
// backend/src/api/mobile/index.ts
import mindmapsRouter from "./mindmaps.js";
mobileRouter.use("/mindmaps", mindmapsRouter);
```