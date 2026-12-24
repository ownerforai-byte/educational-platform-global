# REFERENCE_FILE — Code Symbol & Cross-Reference Catalog

Generated from `graphify-out/graph.json` (40129 symbols, 101126 links).
Regenerate: `node scripts/build-reference.mjs --files <path1>,<path2>`
Rule: update this file after every audit/edit (see AGENTS.md "Reference File Rule").

---

## 🔍 Quick Symbol Lookup (definition location)
Find where any symbol is defined: `symbol → file:L#`. Sorted alphabetically.

| Symbol | Kind | Defined at |
|---|---|---|
| `community-timeline-view.tsx` | file | `frontend/features/community/community-timeline-view.tsx:L1` |
| `CommunityTimelineView()` | function | `frontend/features/community/community-timeline-view.tsx:L10` |
| `GroupCard()` | function | `frontend/components/study/settings-view.tsx:L46` |
| `IconType` | class | `frontend/components/study/settings-view.tsx:L44` |
| `Row()` | function | `frontend/components/study/settings-view.tsx:L70` |
| `RowLink()` | function | `frontend/components/study/settings-view.tsx:L97` |
| `settings-view.tsx` | file | `frontend/components/study/settings-view.tsx:L1` |
| `SettingsView()` | function | `frontend/components/study/settings-view.tsx:L130` |

---

## 📁 Per-File Symbol Layout (start–end lines)

### `frontend/components/study/settings-view.tsx` — 6 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `settings-view.tsx` | file | L1–L43 |
| `IconType` | class | L44–L45 |
| `GroupCard()` | function | L46–L69 |
| `Row()` | function | L70–L96 |
| `RowLink()` | function | L97–L129 |
| `SettingsView()` | function | L130–L369 |

### `frontend/features/community/community-timeline-view.tsx` — 2 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `community-timeline-view.tsx` | file | L1–L9 |
| `CommunityTimelineView()` | function | L10–L142 |

---

## 🔗 Cross-References (where each symbol is used — blast radius)
For each symbol: definition → all places that reference/call/import it.
Format: `symbol (file:L#)` → `file:L# (relation)`, ...

- `settings-view.tsx` (`frontend/components/study/settings-view.tsx:L1`) → `frontend/app/(app)/settings/page.tsx:L2` (imports_from), `frontend/components/study/settings-view.tsx:L26` (imports_from), `frontend/components/study/settings-view.tsx:L27` (imports_from), `frontend/components/study/settings-view.tsx:L28` (imports_from), `frontend/components/study/settings-view.tsx:L29` (imports_from), `frontend/components/study/settings-view.tsx:L3` (imports_from), `frontend/components/study/settings-view.tsx:L30` (imports_from), `frontend/components/study/settings-view.tsx:L31` (imports_from), `frontend/components/study/settings-view.tsx:L32` (imports_from), `frontend/components/study/settings-view.tsx:L33` (imports_from), `frontend/components/study/settings-view.tsx:L34` (imports_from), `frontend/components/study/settings-view.tsx:L35` (imports_from), `frontend/components/study/settings-view.tsx:L4` (imports_from), `frontend/tests/components/study/study-hardening.test.tsx:L14` (imports_from), `frontend/tests/components/study/study-views.test.tsx:L102` (imports_from), `frontend/components/study/settings-view.tsx:L130` (contains), `frontend/components/study/settings-view.tsx:L44` (contains), `frontend/components/study/settings-view.tsx:L46` (contains), `frontend/components/study/settings-view.tsx:L70` (contains), `frontend/components/study/settings-view.tsx:L97` (contains)
- `IconType` (`frontend/components/study/settings-view.tsx:L44`) → `frontend/components/study/settings-view.tsx:L44` (contains)
- `GroupCard()` (`frontend/components/study/settings-view.tsx:L46`) → `frontend/components/study/settings-view.tsx:L147` (calls), `frontend/components/study/settings-view.tsx:L46` (contains)
- `Row()` (`frontend/components/study/settings-view.tsx:L70`) → `frontend/components/study/settings-view.tsx:L148` (calls), `frontend/components/study/settings-view.tsx:L70` (contains)
- `RowLink()` (`frontend/components/study/settings-view.tsx:L97`) → `frontend/components/study/settings-view.tsx:L207` (calls), `frontend/components/study/settings-view.tsx:L97` (contains)
- `SettingsView()` (`frontend/components/study/settings-view.tsx:L130`) → `frontend/app/(app)/settings/page.tsx:L11` (calls), `frontend/components/study/settings-view.tsx:L131` (calls), `frontend/components/study/settings-view.tsx:L132` (calls), `frontend/components/study/settings-view.tsx:L144` (calls), `frontend/components/study/settings-view.tsx:L147` (calls), `frontend/components/study/settings-view.tsx:L148` (calls), `frontend/components/study/settings-view.tsx:L149` (calls), `frontend/components/study/settings-view.tsx:L152` (calls), `frontend/components/study/settings-view.tsx:L169` (calls), `frontend/components/study/settings-view.tsx:L207` (calls), `frontend/components/study/settings-view.tsx:L254` (calls), `frontend/components/study/settings-view.tsx:L197` (references), `frontend/app/(app)/settings/page.tsx:L2` (imports), `frontend/tests/components/study/study-hardening.test.tsx:L14` (imports), `frontend/components/study/settings-view.tsx:L130` (contains), `frontend/tests/components/study/study-views.test.tsx:L134` (indirect_call)
- `community-timeline-view.tsx` (`frontend/features/community/community-timeline-view.tsx:L1`) → `frontend/features/community/community-board.tsx:L9` (imports_from), `frontend/features/community/community-timeline-view.tsx:L3` (imports_from), `frontend/features/community/community-timeline-view.tsx:L4` (imports_from), `frontend/features/community/community-timeline-view.tsx:L5` (imports_from), `frontend/features/community/community-timeline-view.tsx:L6` (imports_from), `frontend/features/community/community-timeline-view.tsx:L7` (imports_from), `frontend/features/community/community-timeline-view.tsx:L8` (imports_from), `frontend/features/community/community-timeline-view.tsx:L10` (contains)
- `CommunityTimelineView()` (`frontend/features/community/community-timeline-view.tsx:L10`) → `frontend/features/community/community-board.tsx:L59` (calls), `frontend/features/community/community-timeline-view.tsx:L104` (calls), `frontend/features/community/community-timeline-view.tsx:L11` (calls), `frontend/features/community/community-timeline-view.tsx:L51` (calls), `frontend/features/community/community-timeline-view.tsx:L53` (calls), `frontend/features/community/community-timeline-view.tsx:L61` (calls), `frontend/features/community/community-timeline-view.tsx:L89` (calls), `frontend/features/community/community-board.tsx:L9` (imports), `frontend/features/community/community-timeline-view.tsx:L10` (contains)

---

## Summary

- Files cataloged: 2
- Unique symbols: 8
- Quick lookup: 8 symbols indexed above.
- Source: `graphify-out/graph.json` (rebuild with `graphify update .`)

