# REFERENCE_FILE — Code Symbol & Cross-Reference Catalog

Generated from `graphify-out/graph.json` (40787 symbols, 103367 links).
Regenerate: `node scripts/build-reference.mjs --files <path1>,<path2>`
Rule: update this file after every audit/edit (see AGENTS.md "Reference File Rule").

---

## 🔍 Quick Symbol Lookup (definition location)
Find where any symbol is defined: `symbol → file:L#`. Sorted alphabetically.

| Symbol | Kind | Defined at |
|---|---|---|
| `_request_completion()` | function | `scripts/agents/community_model_set.py:L32` |
| `askAgent()` | function | `backend/src/api/ai/chapter-post.controller.ts:L758` |
| `askVeer()` | function | `backend/src/api/ai/chapter-post.controller.ts:L428` |
| `attachTemplate()` | function | `backend/src/api/ai/chapter-post.controller.ts:L816` |
| `buildLearnerContextPrompt()` | function | `backend/src/services/learner-context.service.ts:L124` |
| `buildUserPrompt()` | function | `backend/src/api/ai/chapter-post.controller.ts:L154` |
| `CEE_SUBJECTS` | file | `backend/src/api/ai/chapter-post.controller.ts:L75` |
| `chapter-post.controller.ts` | file | `backend/src/api/ai/chapter-post.controller.ts:L1` |
| `cleanTopics()` | function | `backend/src/api/ai/chapter-post.controller.ts:L81` |
| `community_model_set.py` | file | `scripts/agents/community_model_set.py:L1` |
| `cronKeyOk()` | function | `backend/src/api/ai/chapter-post.controller.ts:L96` |
| `FILL_AGENT_PROMPT()` | function | `backend/src/api/ai/chapter-post.controller.ts:L789` |
| `fillDiagramGap()` | function | `backend/src/api/ai/chapter-post.controller.ts:L505` |
| `fillMissingGroups()` | function | `backend/src/api/ai/chapter-post.controller.ts:L457` |
| `formatLearnerContextBlock()` | function | `backend/src/services/learner-context.service.ts:L57` |
| `generate_set()` | function | `scripts/agents/community_model_set.py:L80` |
| `generateChapterPaper()` | function | `backend/src/api/ai/chapter-post.controller.ts:L579` |
| `getService()` | function | `backend/src/api/ai/chapter-post.controller.ts:L60` |
| `isUniqueViolation()` | function | `backend/src/api/user/state.controller.ts:L47` |
| `learner-context.service.ts` | file | `backend/src/services/learner-context.service.ts:L1` |
| `loadCatalogueFromContentTree()` | function | `backend/src/api/ai/chapter-post.controller.ts:L953` |
| `loadOrderedRoundCatalogue()` | function | `backend/src/api/ai/chapter-post.controller.ts:L1037` |
| `main()` | function | `scripts/agents/community_model_set.py:L152` |
| `normalizeDiagrams()` | function | `backend/src/api/ai/chapter-post.controller.ts:L203` |
| `normalizeQuestions()` | function | `backend/src/api/ai/chapter-post.controller.ts:L219` |
| `parse_set()` | function | `scripts/agents/community_model_set.py:L59` |
| `parseJsonLeniently()` | function | `backend/src/api/ai/chapter-post.controller.ts:L376` |
| `PostInput` | class | `backend/src/api/ai/chapter-post.controller.ts:L566` |
| `RawQuestion` | class | `backend/src/api/ai/chapter-post.controller.ts:L192` |
| `readNamespacePayload()` | function | `backend/src/services/learner-context.service.ts:L21` |
| `readRow()` | function | `backend/src/api/user/state.controller.ts:L52` |
| `readRowWithFallback()` | function | `backend/src/api/user/state.controller.ts:L63` |
| `repairMarks()` | function | `backend/src/api/ai/chapter-post.controller.ts:L298` |
| `router` | file | `backend/src/api/user/state.controller.ts:L20` |
| `router` | file | `backend/src/api/ai/chapter-post.controller.ts:L57` |
| `searchContext()` | function | `backend/src/api/ai/chapter-post.controller.ts:L89` |
| `state.controller.ts` | file | `backend/src/api/user/state.controller.ts:L1` |
| `StateRow` | class | `backend/src/api/user/state.controller.ts:L26` |
| `validatePaper()` | function | `backend/src/api/ai/chapter-post.controller.ts:L340` |
| `validNamespace()` | function | `backend/src/api/user/state.controller.ts:L32` |
| `validPayload()` | function | `backend/src/api/user/state.controller.ts:L36` |
| `Writes ONE community model set (question, answer, explanation) with SubQ Savant…` | file | `scripts/agents/community_model_set.py:L2` |

---

## 📁 Per-File Symbol Layout (start–end lines)

### `backend/src/api/user/state.controller.ts` — 8 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `state.controller.ts` | file | L1–L19 |
| `router` | file | L20–L25 |
| `StateRow` | class | L26–L31 |
| `validNamespace()` | function | L32–L35 |
| `validPayload()` | function | L36–L46 |
| `isUniqueViolation()` | function | L47–L51 |
| `readRow()` | function | L52–L62 |
| `readRowWithFallback()` | function | L63–L327 |

### `backend/src/services/learner-context.service.ts` — 4 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `learner-context.service.ts` | file | L1–L20 |
| `readNamespacePayload()` | function | L21–L56 |
| `formatLearnerContextBlock()` | function | L57–L123 |
| `buildLearnerContextPrompt()` | function | L124–L124 |

### `backend/src/api/ai/chapter-post.controller.ts` — 24 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `chapter-post.controller.ts` | file | L1–L56 |
| `router` | file | L57–L59 |
| `getService()` | function | L60–L74 |
| `CEE_SUBJECTS` | file | L75–L80 |
| `cleanTopics()` | function | L81–L88 |
| `searchContext()` | function | L89–L95 |
| `cronKeyOk()` | function | L96–L153 |
| `buildUserPrompt()` | function | L154–L191 |
| `RawQuestion` | class | L192–L202 |
| `normalizeDiagrams()` | function | L203–L218 |
| `normalizeQuestions()` | function | L219–L297 |
| `repairMarks()` | function | L298–L339 |
| `validatePaper()` | function | L340–L375 |
| `parseJsonLeniently()` | function | L376–L427 |
| `askVeer()` | function | L428–L456 |
| `fillMissingGroups()` | function | L457–L504 |
| `fillDiagramGap()` | function | L505–L565 |
| `PostInput` | class | L566–L578 |
| `generateChapterPaper()` | function | L579–L757 |
| `askAgent()` | function | L758–L788 |
| `FILL_AGENT_PROMPT()` | function | L789–L815 |
| `attachTemplate()` | function | L816–L952 |
| `loadCatalogueFromContentTree()` | function | L953–L1036 |
| `loadOrderedRoundCatalogue()` | function | L1037–L1351 |

### `scripts/agents/community_model_set.py` — 6 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `community_model_set.py` | file | L1–L1 |
| `Writes ONE community model set (question, answer, explanation) with SubQ Savant…` | file | L2–L31 |
| `_request_completion()` | function | L32–L58 |
| `parse_set()` | function | L59–L79 |
| `generate_set()` | function | L80–L151 |
| `main()` | function | L152–L316 |

---

## 🔗 Cross-References (where each symbol is used — blast radius)
For each symbol: definition → all places that reference/call/import it.
Format: `symbol (file:L#)` → `file:L# (relation)`, ...

- `state.controller.ts` (`backend/src/api/user/state.controller.ts:L1`) → `backend/src/api/user/state.controller.ts:L32` (contains), `backend/src/api/user/state.controller.ts:L36` (contains), `backend/src/api/user/state.controller.ts:L47` (contains), `backend/src/api/user/state.controller.ts:L52` (contains), `backend/src/api/user/state.controller.ts:L63` (contains), `backend/src/api/user/index.ts:L2` (re_exports), `backend/src/domains/users/index.ts:L8` (re_exports), `backend/src/api/index.ts:L18` (imports_from), `backend/src/api/user/state.controller.ts:L1` (imports_from), `backend/src/api/user/state.controller.ts:L2` (imports_from), `backend/src/api/user/state.controller.ts:L3` (imports_from), `backend/src/api/user/state.controller.ts:L4` (imports_from), `backend/src/api/user/state.controller.ts:L5` (imports_from), `backend/src/api/user/state.controller.ts:L6` (imports_from), `backend/src/api/user/user.routes.ts:L4` (imports_from), `backend/tests/integration/user-state-route.test.ts:L121` (imports_from), `backend/src/api/user/state.controller.ts:L20` (contains), `backend/src/api/user/state.controller.ts:L26` (contains), `backend/src/api/user/state.controller.ts:L90` (indirect_call)
- `router` (`backend/src/api/user/state.controller.ts:L20`) → `backend/src/api/user/user.routes.ts:L4` (imports), `backend/src/api/user/state.controller.ts:L20` (contains)
- `StateRow` (`backend/src/api/user/state.controller.ts:L26`) → `backend/src/api/user/state.controller.ts:L26` (contains)
- `validNamespace()` (`backend/src/api/user/state.controller.ts:L32`) → `backend/src/api/user/state.controller.ts:L32` (contains)
- `validPayload()` (`backend/src/api/user/state.controller.ts:L36`) → `backend/src/api/user/state.controller.ts:L36` (contains)
- `isUniqueViolation()` (`backend/src/api/user/state.controller.ts:L47`) → `backend/src/api/user/state.controller.ts:L47` (contains)
- `readRow()` (`backend/src/api/user/state.controller.ts:L52`) → `backend/src/api/user/state.controller.ts:L68` (calls), `backend/src/api/user/state.controller.ts:L52` (contains)
- `readRowWithFallback()` (`backend/src/api/user/state.controller.ts:L63`) → `backend/src/api/user/state.controller.ts:L68` (calls), `backend/src/api/user/state.controller.ts:L70` (calls), `backend/src/api/user/state.controller.ts:L63` (contains)
- `learner-context.service.ts` (`backend/src/services/learner-context.service.ts:L1`) → `backend/src/api/ai/chat.controller.ts:L47` (imports_from), `backend/src/services/learner-context.service.ts:L10` (imports_from), `backend/src/services/learner-context.service.ts:L8` (imports_from), `backend/src/services/learner-context.service.ts:L9` (imports_from), `backend/tests/unit/learner-context.test.ts:L2` (imports_from), `backend/src/services/learner-context.service.ts:L124` (contains), `backend/src/services/learner-context.service.ts:L21` (contains), `backend/src/services/learner-context.service.ts:L57` (contains)
- `readNamespacePayload()` (`backend/src/services/learner-context.service.ts:L21`) → `backend/src/services/learner-context.service.ts:L128` (calls), `backend/src/services/learner-context.service.ts:L37` (calls), `backend/src/services/learner-context.service.ts:L21` (contains)
- `formatLearnerContextBlock()` (`backend/src/services/learner-context.service.ts:L57`) → `backend/src/services/learner-context.service.ts:L131` (calls), `backend/tests/unit/learner-context.test.ts:L2` (imports), `backend/src/services/learner-context.service.ts:L57` (contains)
- `buildLearnerContextPrompt()` (`backend/src/services/learner-context.service.ts:L124`) → `backend/src/services/learner-context.service.ts:L128` (calls), `backend/src/services/learner-context.service.ts:L131` (calls), `backend/src/api/ai/chat.controller.ts:L47` (imports), `backend/src/services/learner-context.service.ts:L124` (contains)
- `chapter-post.controller.ts` (`backend/src/api/ai/chapter-post.controller.ts:L1`) → `backend/src/api/ai/chapter-post.controller.ts:L1037` (contains), `backend/src/api/ai/chapter-post.controller.ts:L579` (contains), `backend/src/api/ai/chapter-post.controller.ts:L81` (contains), `backend/src/api/ai/chapter-post.controller.ts:L96` (contains), `backend/src/api/ai/ai.routes.ts:L2` (imports_from), `backend/src/api/ai/chapter-post.controller.ts:L1` (imports_from), `backend/src/api/ai/chapter-post.controller.ts:L10` (imports_from), `backend/src/api/ai/chapter-post.controller.ts:L11` (imports_from), `backend/src/api/ai/chapter-post.controller.ts:L12` (imports_from), `backend/src/api/ai/chapter-post.controller.ts:L13` (imports_from), `backend/src/api/ai/chapter-post.controller.ts:L14` (imports_from), `backend/src/api/ai/chapter-post.controller.ts:L2` (imports_from), `backend/src/api/ai/chapter-post.controller.ts:L3` (imports_from), `backend/src/api/ai/chapter-post.controller.ts:L4` (imports_from), `backend/src/api/ai/chapter-post.controller.ts:L5` (imports_from), `backend/src/api/ai/chapter-post.controller.ts:L6` (imports_from), `backend/src/api/ai/chapter-post.controller.ts:L7` (imports_from), `backend/src/api/ai/chapter-post.controller.ts:L8` (imports_from), `backend/src/api/ai/chapter-post.controller.ts:L9` (imports_from), `backend/tests/unit/chapter-post.test.ts:L19` (imports_from), `backend/src/api/ai/chapter-post.controller.ts:L154` (contains), `backend/src/api/ai/chapter-post.controller.ts:L192` (contains), `backend/src/api/ai/chapter-post.controller.ts:L203` (contains), `backend/src/api/ai/chapter-post.controller.ts:L219` (contains), `backend/src/api/ai/chapter-post.controller.ts:L298` (contains), `backend/src/api/ai/chapter-post.controller.ts:L340` (contains), `backend/src/api/ai/chapter-post.controller.ts:L376` (contains), `backend/src/api/ai/chapter-post.controller.ts:L428` (contains), `backend/src/api/ai/chapter-post.controller.ts:L457` (contains), `backend/src/api/ai/chapter-post.controller.ts:L505` (contains), `backend/src/api/ai/chapter-post.controller.ts:L566` (contains), `backend/src/api/ai/chapter-post.controller.ts:L57` (contains), `backend/src/api/ai/chapter-post.controller.ts:L60` (contains), `backend/src/api/ai/chapter-post.controller.ts:L75` (contains), `backend/src/api/ai/chapter-post.controller.ts:L758` (contains), `backend/src/api/ai/chapter-post.controller.ts:L789` (contains), `backend/src/api/ai/chapter-post.controller.ts:L816` (contains), `backend/src/api/ai/chapter-post.controller.ts:L89` (contains), `backend/src/api/ai/chapter-post.controller.ts:L953` (contains), `backend/src/api/ai/chapter-post.controller.ts:L1097` (indirect_call)
- `router` (`backend/src/api/ai/chapter-post.controller.ts:L57`) → `backend/src/api/ai/chapter-post.controller.ts:L57` (contains)
- `getService()` (`backend/src/api/ai/chapter-post.controller.ts:L60`) → `backend/src/api/ai/chapter-post.controller.ts:L762` (calls), `backend/src/api/ai/chapter-post.controller.ts:L431` (calls), `backend/src/api/ai/chapter-post.controller.ts:L533` (calls), `backend/src/api/ai/chapter-post.controller.ts:L479` (calls), `backend/src/api/ai/chapter-post.controller.ts:L586` (calls), `backend/src/api/ai/chapter-post.controller.ts:L61` (calls), `backend/src/api/ai/chapter-post.controller.ts:L60` (contains)
- `CEE_SUBJECTS` (`backend/src/api/ai/chapter-post.controller.ts:L75`) → `backend/src/api/ai/chapter-post.controller.ts:L75` (contains)
- `cleanTopics()` (`backend/src/api/ai/chapter-post.controller.ts:L81`) → `backend/src/api/ai/chapter-post.controller.ts:L1025` (calls), `backend/src/api/ai/chapter-post.controller.ts:L1062` (calls), `backend/src/api/ai/chapter-post.controller.ts:L81` (contains)
- `searchContext()` (`backend/src/api/ai/chapter-post.controller.ts:L89`) → `backend/src/api/ai/chapter-post.controller.ts:L600` (calls), `backend/src/api/ai/chapter-post.controller.ts:L89` (contains)
- `cronKeyOk()` (`backend/src/api/ai/chapter-post.controller.ts:L96`) → `backend/src/api/ai/chapter-post.controller.ts:L96` (contains)
- `buildUserPrompt()` (`backend/src/api/ai/chapter-post.controller.ts:L154`) → `backend/src/api/ai/chapter-post.controller.ts:L609` (calls), `backend/src/api/ai/chapter-post.controller.ts:L154` (contains)
- `RawQuestion` (`backend/src/api/ai/chapter-post.controller.ts:L192`) → `backend/src/api/ai/chapter-post.controller.ts:L192` (contains)
- `normalizeDiagrams()` (`backend/src/api/ai/chapter-post.controller.ts:L203`) → `backend/src/api/ai/chapter-post.controller.ts:L210` (calls), `backend/src/api/ai/chapter-post.controller.ts:L258` (calls), `backend/src/api/ai/chapter-post.controller.ts:L203` (contains)
- `normalizeQuestions()` (`backend/src/api/ai/chapter-post.controller.ts:L219`) → `backend/src/api/ai/chapter-post.controller.ts:L435` (calls), `backend/src/api/ai/chapter-post.controller.ts:L486` (calls), `backend/src/api/ai/chapter-post.controller.ts:L665` (calls), `backend/src/api/ai/chapter-post.controller.ts:L258` (calls), `backend/src/api/ai/chapter-post.controller.ts:L219` (contains)
- `repairMarks()` (`backend/src/api/ai/chapter-post.controller.ts:L298`) → `backend/src/api/ai/chapter-post.controller.ts:L436` (calls), `backend/src/api/ai/chapter-post.controller.ts:L644` (calls), `backend/tests/unit/chapter-post.test.ts:L19` (imports), `backend/src/api/ai/chapter-post.controller.ts:L298` (contains)
- `validatePaper()` (`backend/src/api/ai/chapter-post.controller.ts:L340`) → `backend/src/api/ai/chapter-post.controller.ts:L694` (calls), `backend/src/api/ai/chapter-post.controller.ts:L340` (contains)
- `parseJsonLeniently()` (`backend/src/api/ai/chapter-post.controller.ts:L376`) → `backend/src/api/ai/chapter-post.controller.ts:L433` (calls), `backend/src/api/ai/chapter-post.controller.ts:L382` (calls), `backend/tests/unit/chapter-post.test.ts:L19` (imports), `backend/src/api/ai/chapter-post.controller.ts:L376` (contains)
- `askVeer()` (`backend/src/api/ai/chapter-post.controller.ts:L428`) → `backend/src/api/ai/chapter-post.controller.ts:L431` (calls), `backend/src/api/ai/chapter-post.controller.ts:L432` (calls), `backend/src/api/ai/chapter-post.controller.ts:L433` (calls), `backend/src/api/ai/chapter-post.controller.ts:L435` (calls), `backend/src/api/ai/chapter-post.controller.ts:L436` (calls), `backend/src/api/ai/chapter-post.controller.ts:L628` (calls), `backend/src/api/ai/chapter-post.controller.ts:L428` (contains)
- `fillMissingGroups()` (`backend/src/api/ai/chapter-post.controller.ts:L457`) → `backend/src/api/ai/chapter-post.controller.ts:L479` (calls), `backend/src/api/ai/chapter-post.controller.ts:L483` (calls), `backend/src/api/ai/chapter-post.controller.ts:L486` (calls), `backend/src/api/ai/chapter-post.controller.ts:L643` (calls), `backend/src/api/ai/chapter-post.controller.ts:L457` (contains)
- `fillDiagramGap()` (`backend/src/api/ai/chapter-post.controller.ts:L505`) → `backend/src/api/ai/chapter-post.controller.ts:L533` (calls), `backend/src/api/ai/chapter-post.controller.ts:L537` (calls), `backend/src/api/ai/chapter-post.controller.ts:L541` (calls), `backend/src/api/ai/chapter-post.controller.ts:L552` (calls), `backend/src/api/ai/chapter-post.controller.ts:L708` (calls), `backend/src/api/ai/chapter-post.controller.ts:L505` (contains)
- `PostInput` (`backend/src/api/ai/chapter-post.controller.ts:L566`) → `backend/src/api/ai/chapter-post.controller.ts:L566` (contains)
- `generateChapterPaper()` (`backend/src/api/ai/chapter-post.controller.ts:L579`) → `backend/src/api/ai/chapter-post.controller.ts:L583` (calls), `backend/src/api/ai/chapter-post.controller.ts:L585` (calls), `backend/src/api/ai/chapter-post.controller.ts:L586` (calls), `backend/src/api/ai/chapter-post.controller.ts:L597` (calls), `backend/src/api/ai/chapter-post.controller.ts:L600` (calls), `backend/src/api/ai/chapter-post.controller.ts:L609` (calls), `backend/src/api/ai/chapter-post.controller.ts:L622` (calls), `backend/src/api/ai/chapter-post.controller.ts:L628` (calls), `backend/src/api/ai/chapter-post.controller.ts:L643` (calls), `backend/src/api/ai/chapter-post.controller.ts:L644` (calls), `backend/src/api/ai/chapter-post.controller.ts:L648` (calls), `backend/src/api/ai/chapter-post.controller.ts:L652` (calls), `backend/src/api/ai/chapter-post.controller.ts:L661` (calls), `backend/src/api/ai/chapter-post.controller.ts:L665` (calls), `backend/src/api/ai/chapter-post.controller.ts:L687` (calls), `backend/src/api/ai/chapter-post.controller.ts:L694` (calls), `backend/src/api/ai/chapter-post.controller.ts:L708` (calls), `backend/src/api/ai/chapter-post.controller.ts:L736` (calls), `backend/src/api/ai/chapter-post.controller.ts:L743` (calls), `backend/src/api/ai/chapter-post.controller.ts:L749` (calls), `backend/src/api/ai/chapter-post.controller.ts:L750` (calls), `backend/src/api/ai/chapter-post.controller.ts:L579` (contains)
- `askAgent()` (`backend/src/api/ai/chapter-post.controller.ts:L758`) → `backend/src/api/ai/chapter-post.controller.ts:L762` (calls), `backend/src/api/ai/chapter-post.controller.ts:L843` (calls), `backend/src/api/ai/chapter-post.controller.ts:L652` (calls), `backend/src/api/ai/chapter-post.controller.ts:L758` (contains)
- `FILL_AGENT_PROMPT()` (`backend/src/api/ai/chapter-post.controller.ts:L789`) → `backend/src/api/ai/chapter-post.controller.ts:L901` (calls), `backend/src/api/ai/chapter-post.controller.ts:L789` (contains)
- `attachTemplate()` (`backend/src/api/ai/chapter-post.controller.ts:L816`) → `backend/src/api/ai/chapter-post.controller.ts:L843` (calls), `backend/src/api/ai/chapter-post.controller.ts:L845` (calls), `backend/src/api/ai/chapter-post.controller.ts:L901` (calls), `backend/src/api/ai/chapter-post.controller.ts:L736` (calls), `backend/src/api/ai/chapter-post.controller.ts:L816` (contains)
- `loadCatalogueFromContentTree()` (`backend/src/api/ai/chapter-post.controller.ts:L953`) → `backend/src/api/ai/chapter-post.controller.ts:L1021` (calls), `backend/src/api/ai/chapter-post.controller.ts:L1025` (calls), `backend/src/api/ai/chapter-post.controller.ts:L954` (calls), `backend/src/api/ai/chapter-post.controller.ts:L1086` (calls), `backend/src/api/ai/chapter-post.controller.ts:L953` (contains)
- `loadOrderedRoundCatalogue()` (`backend/src/api/ai/chapter-post.controller.ts:L1037`) → `backend/src/api/ai/chapter-post.controller.ts:L1040` (calls), `backend/src/api/ai/chapter-post.controller.ts:L1058` (calls), `backend/src/api/ai/chapter-post.controller.ts:L1062` (calls), `backend/src/api/ai/chapter-post.controller.ts:L1086` (calls), `backend/src/api/ai/chapter-post.controller.ts:L1094` (calls), `backend/src/api/ai/chapter-post.controller.ts:L1037` (contains)
- `community_model_set.py` (`scripts/agents/community_model_set.py:L1`) → `scripts/agents/community_model_set.py:L19` (imports_from), `scripts/agents/community_model_set.py:L20` (imports_from), `scripts/agents/community_model_set.py:L152` (contains), `scripts/agents/community_model_set.py:L32` (contains), `scripts/agents/community_model_set.py:L59` (contains), `scripts/agents/community_model_set.py:L80` (contains), `scripts/agents/community_model_set.py:L2` (rationale_for)
- `Writes ONE community model set (question, answer, explanation) with SubQ Savant…` (`scripts/agents/community_model_set.py:L2`) → `scripts/agents/community_model_set.py:L2` (rationale_for)
- `_request_completion()` (`scripts/agents/community_model_set.py:L32`) → `scripts/agents/community_model_set.py:L92` (calls), `scripts/agents/community_model_set.py:L46` (calls), `scripts/agents/community_model_set.py:L32` (contains)
- `parse_set()` (`scripts/agents/community_model_set.py:L59`) → `scripts/agents/community_model_set.py:L96` (calls), `scripts/agents/community_model_set.py:L61` (calls), `scripts/agents/community_model_set.py:L68` (calls), `scripts/agents/community_model_set.py:L59` (contains)
- `generate_set()` (`scripts/agents/community_model_set.py:L80`) → `scripts/agents/community_model_set.py:L85` (calls), `scripts/agents/community_model_set.py:L92` (calls), `scripts/agents/community_model_set.py:L96` (calls), `scripts/agents/community_model_set.py:L167` (calls), `scripts/agents/community_model_set.py:L80` (contains)
- `main()` (`scripts/agents/community_model_set.py:L152`) → `scripts/agents/community_model_set.py:L155` (calls), `scripts/agents/community_model_set.py:L167` (calls), `scripts/agents/community_model_set.py:L177` (calls), `scripts/agents/community_model_set.py:L152` (contains)

---

## Summary

- Files cataloged: 4
- Unique symbols: 42
- Quick lookup: 42 symbols indexed above.
- Source: `graphify-out/graph.json` (rebuild with `graphify update .`)

