# REFERENCE_FILE — Code Symbol & Cross-Reference Catalog

Generated from `graphify-out/graph.json` (40210 symbols, 101462 links).
Regenerate: `node scripts/build-reference.mjs --files <path1>,<path2>`
Rule: update this file after every audit/edit (see AGENTS.md "Reference File Rule").

---

## 🔍 Quick Symbol Lookup (definition location)
Find where any symbol is defined: `symbol → file:L#`. Sorted alphabetically.

| Symbol | Kind | Defined at |
|---|---|---|
| `attachmentSummary()` | function | `frontend/features/community/feed-post-row.tsx:L45` |
| `community-timeline-view.tsx` | file | `frontend/features/community/community-timeline-view.tsx:L1` |
| `CommunityTimelineView()` | function | `frontend/features/community/community-timeline-view.tsx:L12` |
| `feed-post-row.tsx` | file | `frontend/features/community/feed-post-row.tsx:L1` |
| `FeedPostRow` | file | `frontend/features/community/feed-post-row.tsx:L105` |
| `FeedPostRowProps` | class | `frontend/features/community/feed-post-row.tsx:L87` |
| `FeedPostRowThreadProps` | class | `frontend/features/community/feed-post-row.tsx:L61` |
| `NOTE: repost/quote stay in the props contract (callers still pass them)` | file | `frontend/features/community/feed-post-row.tsx:L113` |

---

## 📁 Per-File Symbol Layout (start–end lines)

### `frontend/features/community/community-timeline-view.tsx` — 2 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `community-timeline-view.tsx` | file | L1–L11 |
| `CommunityTimelineView()` | function | L12–L161 |

### `frontend/features/community/feed-post-row.tsx` — 6 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `feed-post-row.tsx` | file | L1–L44 |
| `attachmentSummary()` | function | L45–L60 |
| `FeedPostRowThreadProps` | class | L61–L86 |
| `FeedPostRowProps` | class | L87–L104 |
| `FeedPostRow` | file | L105–L112 |
| `NOTE: repost/quote stay in the props contract (callers still pass them)` | file | L113–L482 |

---

## 🔗 Cross-References (where each symbol is used — blast radius)
For each symbol: definition → all places that reference/call/import it.
Format: `symbol (file:L#)` → `file:L# (relation)`, ...

- `community-timeline-view.tsx` (`frontend/features/community/community-timeline-view.tsx:L1`) → `frontend/features/community/community-board.tsx:L9` (imports_from), `frontend/features/community/community-timeline-view.tsx:L10` (imports_from), `frontend/features/community/community-timeline-view.tsx:L3` (imports_from), `frontend/features/community/community-timeline-view.tsx:L4` (imports_from), `frontend/features/community/community-timeline-view.tsx:L5` (imports_from), `frontend/features/community/community-timeline-view.tsx:L6` (imports_from), `frontend/features/community/community-timeline-view.tsx:L7` (imports_from), `frontend/features/community/community-timeline-view.tsx:L8` (imports_from), `frontend/features/community/community-timeline-view.tsx:L9` (imports_from), `frontend/features/community/community-timeline-view.tsx:L12` (contains)
- `CommunityTimelineView()` (`frontend/features/community/community-timeline-view.tsx:L12`) → `frontend/features/community/community-board.tsx:L59` (calls), `frontend/features/community/community-timeline-view.tsx:L124` (calls), `frontend/features/community/community-timeline-view.tsx:L13` (calls), `frontend/features/community/community-timeline-view.tsx:L139` (calls), `frontend/features/community/community-timeline-view.tsx:L86` (calls), `frontend/features/community/community-timeline-view.tsx:L88` (calls), `frontend/features/community/community-timeline-view.tsx:L96` (calls), `frontend/features/community/community-board.tsx:L9` (imports), `frontend/features/community/community-timeline-view.tsx:L12` (contains)
- `feed-post-row.tsx` (`frontend/features/community/feed-post-row.tsx:L1`) → `frontend/features/community/community-feed.tsx:L38` (imports_from), `frontend/features/community/community-person-view.tsx:L4` (imports_from), `frontend/features/community/feed-post-row.tsx:L18` (imports_from), `frontend/features/community/feed-post-row.tsx:L19` (imports_from), `frontend/features/community/feed-post-row.tsx:L20` (imports_from), `frontend/features/community/feed-post-row.tsx:L21` (imports_from), `frontend/features/community/feed-post-row.tsx:L22` (imports_from), `frontend/features/community/feed-post-row.tsx:L23` (imports_from), `frontend/features/community/feed-post-row.tsx:L24` (imports_from), `frontend/features/community/feed-post-row.tsx:L25` (imports_from), `frontend/features/community/feed-post-row.tsx:L26` (imports_from), `frontend/features/community/feed-post-row.tsx:L27` (imports_from), `frontend/features/community/feed-post-row.tsx:L28` (imports_from), `frontend/features/community/feed-post-row.tsx:L3` (imports_from), `frontend/features/community/feed-post-row.tsx:L36` (imports_from), `frontend/features/community/feed-post-row.tsx:L37` (imports_from), `frontend/features/community/feed-post-row.tsx:L38` (imports_from), `frontend/features/community/feed-post-row.tsx:L39` (imports_from), `frontend/features/community/feed-post-row.tsx:L4` (imports_from), `frontend/features/community/feed-post-row.tsx:L40` (imports_from), `frontend/features/community/feed-post-row.tsx:L41` (imports_from), `frontend/features/community/feed-post-row.tsx:L42` (imports_from), `frontend/features/community/feed-post-row.tsx:L43` (imports_from), `frontend/features/community/feed-post-row.tsx:L5` (imports_from), `frontend/tests/features/community-feed-row-actions.test.tsx:L5` (imports_from), `frontend/features/community/feed-post-row.tsx:L105` (contains), `frontend/features/community/feed-post-row.tsx:L45` (contains), `frontend/features/community/feed-post-row.tsx:L61` (contains), `frontend/features/community/feed-post-row.tsx:L87` (contains), `frontend/features/community/feed-post-row.tsx:L113` (rationale_for)
- `attachmentSummary()` (`frontend/features/community/feed-post-row.tsx:L45`) → `frontend/features/community/feed-post-row.tsx:L204` (calls), `frontend/features/community/feed-post-row.tsx:L45` (contains)
- `FeedPostRowThreadProps` (`frontend/features/community/feed-post-row.tsx:L61`) → `frontend/features/community/community-feed.tsx:L71` (references), `frontend/features/community/feed-post-row.tsx:L62` (references), `frontend/features/community/feed-post-row.tsx:L66` (references), `frontend/features/community/community-feed.tsx:L38` (imports), `frontend/features/community/feed-post-row.tsx:L87` (inherits), `frontend/features/community/feed-post-row.tsx:L61` (contains)
- `FeedPostRowProps` (`frontend/features/community/feed-post-row.tsx:L87`) → `frontend/features/community/feed-post-row.tsx:L102` (references), `frontend/features/community/feed-post-row.tsx:L88` (references), `frontend/features/community/feed-post-row.tsx:L87` (inherits), `frontend/features/community/feed-post-row.tsx:L87` (contains)
- `FeedPostRow` (`frontend/features/community/feed-post-row.tsx:L105`) → `frontend/features/community/community-feed.tsx:L408` (calls), `frontend/features/community/community-person-view.tsx:L64` (calls), `frontend/features/community/feed-post-row.tsx:L149` (calls), `frontend/features/community/feed-post-row.tsx:L168` (calls), `frontend/features/community/feed-post-row.tsx:L192` (calls), `frontend/features/community/feed-post-row.tsx:L193` (calls), `frontend/features/community/feed-post-row.tsx:L194` (calls), `frontend/features/community/feed-post-row.tsx:L195` (calls), `frontend/features/community/feed-post-row.tsx:L199` (calls), `frontend/features/community/feed-post-row.tsx:L204` (calls), `frontend/features/community/feed-post-row.tsx:L205` (calls), `frontend/features/community/feed-post-row.tsx:L221` (calls), `frontend/features/community/feed-post-row.tsx:L227` (calls), `frontend/features/community/feed-post-row.tsx:L229` (calls), `frontend/features/community/feed-post-row.tsx:L238` (calls), `frontend/features/community/feed-post-row.tsx:L248` (calls), `frontend/features/community/feed-post-row.tsx:L262` (calls), `frontend/features/community/feed-post-row.tsx:L264` (calls), `frontend/features/community/feed-post-row.tsx:L272` (calls), `frontend/features/community/feed-post-row.tsx:L315` (calls), `frontend/features/community/feed-post-row.tsx:L322` (calls), `frontend/features/community/feed-post-row.tsx:L326` (calls), `frontend/features/community/feed-post-row.tsx:L418` (calls), `frontend/features/community/feed-post-row.tsx:L454` (calls), `frontend/features/community/feed-post-row.tsx:L469` (calls), `frontend/tests/features/community-feed-row-actions.test.tsx:L79` (calls), `frontend/tests/features/community-feed-row-actions.test.tsx:L57` (calls), `frontend/features/community/community-feed.tsx:L38` (imports), `frontend/features/community/community-person-view.tsx:L4` (imports), `frontend/tests/features/community-feed-row-actions.test.tsx:L5` (imports), `frontend/features/community/feed-post-row.tsx:L105` (contains)
- `NOTE: repost/quote stay in the props contract (callers still pass them)` (`frontend/features/community/feed-post-row.tsx:L113`) → `frontend/features/community/feed-post-row.tsx:L113` (rationale_for)

---

## Summary

- Files cataloged: 2
- Unique symbols: 8
- Quick lookup: 8 symbols indexed above.
- Source: `graphify-out/graph.json` (rebuild with `graphify update .`)

