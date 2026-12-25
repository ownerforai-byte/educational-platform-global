# REFERENCE_FILE — Code Symbol & Cross-Reference Catalog

Generated from `graphify-out/graph.json` (40427 symbols, 102355 links).
Regenerate: `node scripts/build-reference.mjs --files <path1>,<path2>`
Rule: update this file after every audit/edit (see AGENTS.md "Reference File Rule").

---

## 🔍 Quick Symbol Lookup (definition location)
Find where any symbol is defined: `symbol → file:L#`. Sorted alphabetically.

| Symbol | Kind | Defined at |
|---|---|---|
| `ACCEPT` | file | `frontend/features/community/community-helpers.tsx:L19` |
| `AccountLock()` | function | `frontend/features/auth/components/require-account.tsx:L39` |
| `AccountPending()` | function | `frontend/features/auth/components/require-account.tsx:L31` |
| `addFiles()` | function | `frontend/features/community/post-composer.tsx:L196` |
| `BoardView` | class | `frontend/features/community/community-helpers.tsx:L21` |
| `canDeleteCommunityFeed()` | function | `frontend/features/community/community-helpers.tsx:L158` |
| `canModerate()` | function | `frontend/features/community/community-helpers.tsx:L163` |
| `community-board.tsx` | file | `frontend/features/community/community-board.tsx:L1` |
| `community-feed.tsx` | file | `frontend/features/community/community-feed.tsx:L1` |
| `community-helpers.tsx` | file | `frontend/features/community/community-helpers.tsx:L1` |
| `community-new-post.tsx` | file | `frontend/features/community/community-new-post.tsx:L1` |
| `community-post-detail-view.tsx` | file | `frontend/features/community/community-post-detail-view.tsx:L1` |
| `community-shell.tsx` | file | `frontend/features/community/community-shell.tsx:L1` |
| `community-timeline-view.tsx` | file | `frontend/features/community/community-timeline-view.tsx:L1` |
| `CommunityBackLink()` | function | `frontend/features/community/community-helpers.tsx:L167` |
| `CommunityBoard()` | function | `frontend/features/community/community-board.tsx:L28` |
| `CommunityBoardChrome()` | function | `frontend/features/community/community-board.tsx:L38` |
| `CommunityBoardController` | class | `frontend/features/community/use-community-board-controller.ts:L1182` |
| `CommunityFeed()` | function | `frontend/features/community/community-feed.tsx:L66` |
| `CommunityFeedProps` | class | `frontend/features/community/community-feed.tsx:L31` |
| `CommunityLoading()` | function | `frontend/features/community/community-helpers.tsx:L182` |
| `CommunityNewPost()` | function | `frontend/features/community/community-new-post.tsx:L9` |
| `CommunityPostDetailView` | file | `frontend/features/community/community-board.tsx:L18` |
| `CommunityPostDetailView()` | function | `frontend/features/community/community-post-detail-view.tsx:L52` |
| `CommunityShell()` | function | `frontend/features/community/community-shell.tsx:L20` |
| `CommunityShellProps` | class | `frontend/features/community/community-shell.tsx:L11` |
| `CommunityShellVariant` | class | `frontend/features/community/community-shell.tsx:L9` |
| `CommunityTimelineView()` | function | `frontend/features/community/community-timeline-view.tsx:L12` |
| `CommunityUnavailable()` | function | `frontend/features/community/community-helpers.tsx:L205` |
| `FeedEmpty()` | function | `frontend/features/community/community-helpers.tsx:L225` |
| `flushSearchSubmit()` | function | `frontend/features/community/community-feed.tsx:L121` |
| `formatBytes()` | function | `frontend/features/community/community-helpers.tsx:L39` |
| `handleSearchInputChange()` | function | `frontend/features/community/community-feed.tsx:L113` |
| `insertMarkup()` | function | `frontend/features/community/post-composer.tsx:L181` |
| `isPublicPath()` | function | `frontend/features/auth/components/require-account.tsx:L15` |
| `looksLikeQuestion()` | function | `frontend/features/community/community-helpers.tsx:L45` |
| `MAX_BYTES` | file | `frontend/features/community/community-helpers.tsx:L18` |
| `MAX_FILES` | file | `frontend/features/community/community-helpers.tsx:L17` |
| `mergeById()` | function | `frontend/features/community/community-helpers.tsx:L137` |
| `mergePostSnapshot()` | function | `frontend/features/community/community-helpers.tsx:L107` |
| `messageOf()` | function | `frontend/features/community/community-helpers.tsx:L35` |
| `plainExcerpt()` | function | `frontend/features/community/community-helpers.tsx:L53` |
| `POLL_MS` | file | `frontend/features/community/community-helpers.tsx:L16` |
| `post-composer.tsx` | file | `frontend/features/community/post-composer.tsx:L1` |
| `PostComposer()` | function | `frontend/features/community/post-composer.tsx:L77` |
| `PUBLIC_EXACT_PATHS` | file | `frontend/features/auth/components/require-account.tsx:L13` |
| `PUBLIC_PATHS` | file | `frontend/features/auth/components/require-account.tsx:L9` |
| `publish()` | function | `frontend/features/community/post-composer.tsx:L262` |
| `QueuedFileItem` | class | `frontend/features/community/post-composer.tsx:L69` |
| `require-account.tsx` | file | `frontend/features/auth/components/require-account.tsx:L1` |
| `RequireAccount()` | function | `frontend/features/auth/components/require-account.tsx:L21` |
| `retryAttachment()` | function | `frontend/features/community/post-composer.tsx:L251` |
| `sameComments()` | function | `frontend/features/community/community-helpers.tsx:L67` |
| `samePostSnapshot()` | function | `frontend/features/community/community-helpers.tsx:L84` |
| `statusOf()` | function | `frontend/features/community/community-helpers.tsx:L31` |
| `tagBot()` | function | `frontend/features/community/post-composer.tsx:L175` |
| `uploadSingleFile()` | function | `frontend/features/community/post-composer.tsx:L221` |
| `use-community-board-controller.ts` | file | `frontend/features/community/use-community-board-controller.ts:L1` |
| `useCommunityBoardController()` | function | `frontend/features/community/use-community-board-controller.ts:L55` |

---

## 📁 Per-File Symbol Layout (start–end lines)

### `frontend/features/auth/components/require-account.tsx` — 7 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `require-account.tsx` | file | L1–L8 |
| `PUBLIC_PATHS` | file | L9–L12 |
| `PUBLIC_EXACT_PATHS` | file | L13–L14 |
| `isPublicPath()` | function | L15–L20 |
| `RequireAccount()` | function | L21–L30 |
| `AccountPending()` | function | L31–L38 |
| `AccountLock()` | function | L39–L62 |

### `frontend/features/community/community-new-post.tsx` — 2 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `community-new-post.tsx` | file | L1–L8 |
| `CommunityNewPost()` | function | L9–L46 |

### `frontend/features/community/post-composer.tsx` — 9 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `post-composer.tsx` | file | L1–L68 |
| `QueuedFileItem` | class | L69–L76 |
| `PostComposer()` | function | L77–L174 |
| `tagBot()` | function | L175–L180 |
| `insertMarkup()` | function | L181–L195 |
| `addFiles()` | function | L196–L220 |
| `uploadSingleFile()` | function | L221–L250 |
| `retryAttachment()` | function | L251–L261 |
| `publish()` | function | L262–L797 |

### `frontend/features/community/community-post-detail-view.tsx` — 2 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `community-post-detail-view.tsx` | file | L1–L51 |
| `CommunityPostDetailView()` | function | L52–L456 |

### `frontend/features/community/community-shell.tsx` — 4 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `community-shell.tsx` | file | L1–L8 |
| `CommunityShellVariant` | class | L9–L10 |
| `CommunityShellProps` | class | L11–L19 |
| `CommunityShell()` | function | L20–L64 |

### `frontend/features/community/community-board.tsx` — 4 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `community-board.tsx` | file | L1–L17 |
| `CommunityPostDetailView` | file | L18–L27 |
| `CommunityBoard()` | function | L28–L37 |
| `CommunityBoardChrome()` | function | L38–L78 |

### `frontend/features/community/community-timeline-view.tsx` — 2 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `community-timeline-view.tsx` | file | L1–L11 |
| `CommunityTimelineView()` | function | L12–L173 |

### `frontend/features/community/community-feed.tsx` — 5 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `community-feed.tsx` | file | L1–L30 |
| `CommunityFeedProps` | class | L31–L65 |
| `CommunityFeed()` | function | L66–L112 |
| `handleSearchInputChange()` | function | L113–L120 |
| `flushSearchSubmit()` | function | L121–L432 |

### `frontend/features/community/community-helpers.tsx` — 21 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `community-helpers.tsx` | file | L1–L15 |
| `POLL_MS` | file | L16–L16 |
| `MAX_FILES` | file | L17–L17 |
| `MAX_BYTES` | file | L18–L18 |
| `ACCEPT` | file | L19–L20 |
| `BoardView` | class | L21–L30 |
| `statusOf()` | function | L31–L34 |
| `messageOf()` | function | L35–L38 |
| `formatBytes()` | function | L39–L44 |
| `looksLikeQuestion()` | function | L45–L52 |
| `plainExcerpt()` | function | L53–L66 |
| `sameComments()` | function | L67–L83 |
| `samePostSnapshot()` | function | L84–L106 |
| `mergePostSnapshot()` | function | L107–L136 |
| `mergeById()` | function | L137–L157 |
| `canDeleteCommunityFeed()` | function | L158–L162 |
| `canModerate()` | function | L163–L166 |
| `CommunityBackLink()` | function | L167–L181 |
| `CommunityLoading()` | function | L182–L204 |
| `CommunityUnavailable()` | function | L205–L224 |
| `FeedEmpty()` | function | L225–L301 |

### `frontend/features/community/use-community-board-controller.ts` — 3 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `use-community-board-controller.ts` | file | L1–L54 |
| `useCommunityBoardController()` | function | L55–L1181 |
| `CommunityBoardController` | class | L1182–L1195 |

---

## 🔗 Cross-References (where each symbol is used — blast radius)
For each symbol: definition → all places that reference/call/import it.
Format: `symbol (file:L#)` → `file:L# (relation)`, ...

- `require-account.tsx` (`frontend/features/auth/components/require-account.tsx:L1`) → `frontend/app/(app)/layout.tsx:L3` (imports_from), `frontend/features/auth/components/require-account.tsx:L3` (imports_from), `frontend/features/auth/components/require-account.tsx:L4` (imports_from), `frontend/features/auth/components/require-account.tsx:L5` (imports_from), `frontend/features/auth/components/require-account.tsx:L6` (imports_from), `frontend/features/auth/components/require-account.tsx:L7` (imports_from), `frontend/tests/features/require-account.test.tsx:L16` (imports_from), `frontend/features/auth/components/require-account.tsx:L13` (contains), `frontend/features/auth/components/require-account.tsx:L15` (contains), `frontend/features/auth/components/require-account.tsx:L21` (contains), `frontend/features/auth/components/require-account.tsx:L31` (contains), `frontend/features/auth/components/require-account.tsx:L39` (contains), `frontend/features/auth/components/require-account.tsx:L9` (contains)
- `PUBLIC_PATHS` (`frontend/features/auth/components/require-account.tsx:L9`) → `frontend/features/auth/components/require-account.tsx:L9` (contains)
- `PUBLIC_EXACT_PATHS` (`frontend/features/auth/components/require-account.tsx:L13`) → `frontend/features/auth/components/require-account.tsx:L13` (contains)
- `isPublicPath()` (`frontend/features/auth/components/require-account.tsx:L15`) → `frontend/features/auth/components/require-account.tsx:L25` (calls), `frontend/features/auth/components/require-account.tsx:L15` (contains)
- `RequireAccount()` (`frontend/features/auth/components/require-account.tsx:L21`) → `frontend/app/(app)/layout.tsx:L17` (calls), `frontend/features/auth/components/require-account.tsx:L23` (calls), `frontend/features/auth/components/require-account.tsx:L25` (calls), `frontend/features/auth/components/require-account.tsx:L26` (calls), `frontend/features/auth/components/require-account.tsx:L28` (calls), `frontend/app/(app)/layout.tsx:L3` (imports), `frontend/tests/features/require-account.test.tsx:L16` (imports), `frontend/features/auth/components/require-account.tsx:L21` (contains)
- `AccountPending()` (`frontend/features/auth/components/require-account.tsx:L31`) → `frontend/features/auth/components/require-account.tsx:L34` (calls), `frontend/features/auth/components/require-account.tsx:L26` (calls), `frontend/features/auth/components/require-account.tsx:L31` (contains)
- `AccountLock()` (`frontend/features/auth/components/require-account.tsx:L39`) → `frontend/features/auth/components/require-account.tsx:L42` (calls), `frontend/features/auth/components/require-account.tsx:L28` (calls), `frontend/features/auth/components/require-account.tsx:L39` (contains)
- `community-new-post.tsx` (`frontend/features/community/community-new-post.tsx:L1`) → `frontend/app/(app)/ai/community/new/page.tsx:L2` (imports_from), `frontend/features/community/community-new-post.tsx:L3` (imports_from), `frontend/features/community/community-new-post.tsx:L4` (imports_from), `frontend/features/community/community-new-post.tsx:L5` (imports_from), `frontend/features/community/community-new-post.tsx:L6` (imports_from), `frontend/features/community/community-new-post.tsx:L9` (contains)
- `CommunityNewPost()` (`frontend/features/community/community-new-post.tsx:L9`) → `frontend/app/(app)/ai/community/new/page.tsx:L9` (calls), `frontend/features/community/community-new-post.tsx:L10` (calls), `frontend/features/community/community-new-post.tsx:L14` (calls), `frontend/features/community/community-new-post.tsx:L20` (calls), `frontend/app/(app)/ai/community/new/page.tsx:L2` (imports), `frontend/features/community/community-new-post.tsx:L9` (contains)
- `post-composer.tsx` (`frontend/features/community/post-composer.tsx:L1`) → `frontend/features/community/post-composer.tsx:L5` (imports_from), `frontend/features/community/community-new-post.tsx:L6` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L35` (imports_from), `frontend/features/community/post-composer.tsx:L21` (imports_from), `frontend/features/community/post-composer.tsx:L22` (imports_from), `frontend/features/community/post-composer.tsx:L23` (imports_from), `frontend/features/community/post-composer.tsx:L24` (imports_from), `frontend/features/community/post-composer.tsx:L25` (imports_from), `frontend/features/community/post-composer.tsx:L3` (imports_from), `frontend/features/community/post-composer.tsx:L33` (imports_from), `frontend/features/community/post-composer.tsx:L38` (imports_from), `frontend/features/community/post-composer.tsx:L39` (imports_from), `frontend/features/community/post-composer.tsx:L47` (imports_from), `frontend/features/community/post-composer.tsx:L48` (imports_from), `frontend/features/community/post-composer.tsx:L49` (imports_from), `frontend/features/community/post-composer.tsx:L50` (imports_from), `frontend/features/community/post-composer.tsx:L6` (imports_from), `frontend/features/community/post-composer.tsx:L7` (imports_from), `frontend/features/community/post-composer.tsx:L69` (contains), `frontend/features/community/post-composer.tsx:L77` (contains)
- `QueuedFileItem` (`frontend/features/community/post-composer.tsx:L69`) → `frontend/features/community/post-composer.tsx:L69` (contains)
- `PostComposer()` (`frontend/features/community/post-composer.tsx:L77`) → `frontend/features/community/community-new-post.tsx:L20` (calls), `frontend/features/community/community-post-detail-view.tsx:L116` (calls), `frontend/features/community/post-composer.tsx:L101` (calls), `frontend/features/community/post-composer.tsx:L123` (calls), `frontend/features/community/post-composer.tsx:L150` (calls), `frontend/features/community/post-composer.tsx:L167` (calls), `frontend/features/community/post-composer.tsx:L228` (calls), `frontend/features/community/post-composer.tsx:L241` (calls), `frontend/features/community/post-composer.tsx:L258` (calls), `frontend/features/community/post-composer.tsx:L288` (calls), `frontend/features/community/post-composer.tsx:L289` (calls), `frontend/features/community/post-composer.tsx:L310` (calls), `frontend/features/community/post-composer.tsx:L329` (calls), `frontend/features/community/post-composer.tsx:L349` (calls), `frontend/features/community/post-composer.tsx:L519` (calls), `frontend/features/community/post-composer.tsx:L554` (calls), `frontend/features/community/post-composer.tsx:L609` (calls), `frontend/features/community/post-composer.tsx:L617` (calls), `frontend/features/community/post-composer.tsx:L643` (calls), `frontend/features/community/post-composer.tsx:L714` (calls), `frontend/features/community/post-composer.tsx:L766` (calls), `frontend/features/community/post-composer.tsx:L175` (contains), `frontend/features/community/post-composer.tsx:L181` (contains), `frontend/features/community/post-composer.tsx:L196` (contains), `frontend/features/community/post-composer.tsx:L251` (contains), `frontend/features/community/post-composer.tsx:L262` (contains), `frontend/features/community/community-new-post.tsx:L6` (imports), `frontend/features/community/community-post-detail-view.tsx:L35` (imports), `frontend/features/community/post-composer.tsx:L77` (contains), `frontend/features/community/post-composer.tsx:L221` (contains)
- `tagBot()` (`frontend/features/community/post-composer.tsx:L175`) → `frontend/features/community/post-composer.tsx:L175` (contains)
- `insertMarkup()` (`frontend/features/community/post-composer.tsx:L181`) → `frontend/features/community/post-composer.tsx:L181` (contains)
- `addFiles()` (`frontend/features/community/post-composer.tsx:L196`) → `frontend/features/community/post-composer.tsx:L196` (contains)
- `uploadSingleFile()` (`frontend/features/community/post-composer.tsx:L221`) → `frontend/features/community/post-composer.tsx:L295` (calls), `frontend/features/community/post-composer.tsx:L255` (calls), `frontend/features/community/post-composer.tsx:L228` (calls), `frontend/features/community/post-composer.tsx:L241` (calls), `frontend/features/community/post-composer.tsx:L221` (contains)
- `retryAttachment()` (`frontend/features/community/post-composer.tsx:L251`) → `frontend/features/community/post-composer.tsx:L255` (calls), `frontend/features/community/post-composer.tsx:L258` (calls), `frontend/features/community/post-composer.tsx:L251` (contains)
- `publish()` (`frontend/features/community/post-composer.tsx:L262`) → `frontend/features/community/post-composer.tsx:L288` (calls), `frontend/features/community/post-composer.tsx:L289` (calls), `frontend/features/community/post-composer.tsx:L295` (calls), `frontend/features/community/post-composer.tsx:L303` (calls), `frontend/features/community/post-composer.tsx:L310` (calls), `frontend/features/community/post-composer.tsx:L313` (calls), `frontend/features/community/post-composer.tsx:L329` (calls), `frontend/features/community/post-composer.tsx:L338` (calls), `frontend/features/community/post-composer.tsx:L262` (contains)
- `community-post-detail-view.tsx` (`frontend/features/community/community-post-detail-view.tsx:L1`) → `frontend/features/community/community-board.tsx:L20` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L18` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L24` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L25` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L26` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L27` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L28` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L29` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L3` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L30` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L31` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L32` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L33` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L34` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L35` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L36` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L37` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L38` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L4` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L43` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L44` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L45` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L5` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L50` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L52` (contains)
- `CommunityPostDetailView()` (`frontend/features/community/community-post-detail-view.tsx:L52`) → `frontend/features/community/community-post-detail-view.tsx:L110` (calls), `frontend/features/community/community-post-detail-view.tsx:L116` (calls), `frontend/features/community/community-post-detail-view.tsx:L120` (calls), `frontend/features/community/community-post-detail-view.tsx:L122` (calls), `frontend/features/community/community-post-detail-view.tsx:L129` (calls), `frontend/features/community/community-post-detail-view.tsx:L134` (calls), `frontend/features/community/community-post-detail-view.tsx:L150` (calls), `frontend/features/community/community-post-detail-view.tsx:L156` (calls), `frontend/features/community/community-post-detail-view.tsx:L167` (calls), `frontend/features/community/community-post-detail-view.tsx:L191` (calls), `frontend/features/community/community-post-detail-view.tsx:L192` (calls), `frontend/features/community/community-post-detail-view.tsx:L211` (calls), `frontend/features/community/community-post-detail-view.tsx:L223` (calls), `frontend/features/community/community-post-detail-view.tsx:L230` (calls), `frontend/features/community/community-post-detail-view.tsx:L232` (calls), `frontend/features/community/community-post-detail-view.tsx:L236` (calls), `frontend/features/community/community-post-detail-view.tsx:L237` (calls), `frontend/features/community/community-post-detail-view.tsx:L307` (calls), `frontend/features/community/community-post-detail-view.tsx:L326` (calls), `frontend/features/community/community-post-detail-view.tsx:L363` (calls), `frontend/features/community/community-post-detail-view.tsx:L366` (calls), `frontend/features/community/community-post-detail-view.tsx:L371` (calls), `frontend/features/community/community-post-detail-view.tsx:L397` (calls), `frontend/features/community/community-post-detail-view.tsx:L410` (calls), `frontend/features/community/community-post-detail-view.tsx:L96` (calls), `frontend/features/community/community-post-detail-view.tsx:L52` (contains)
- `community-shell.tsx` (`frontend/features/community/community-shell.tsx:L1`) → `frontend/features/community/community-board.tsx:L8` (imports_from), `frontend/features/community/community-shell.tsx:L3` (imports_from), `frontend/features/community/community-shell.tsx:L4` (imports_from), `frontend/features/community/community-shell.tsx:L5` (imports_from), `frontend/features/community/community-shell.tsx:L6` (imports_from), `frontend/features/community/community-shell.tsx:L7` (imports_from), `frontend/features/community/community-shell.tsx:L11` (contains), `frontend/features/community/community-shell.tsx:L20` (contains), `frontend/features/community/community-shell.tsx:L9` (contains)
- `CommunityShellVariant` (`frontend/features/community/community-shell.tsx:L9`) → `frontend/features/community/community-shell.tsx:L9` (contains)
- `CommunityShellProps` (`frontend/features/community/community-shell.tsx:L11`) → `frontend/features/community/community-shell.tsx:L13` (references), `frontend/features/community/community-shell.tsx:L11` (contains)
- `CommunityShell()` (`frontend/features/community/community-shell.tsx:L20`) → `frontend/features/community/community-board.tsx:L46` (calls), `frontend/features/community/community-shell.tsx:L28` (calls), `frontend/features/community/community-shell.tsx:L32` (calls), `frontend/features/community/community-shell.tsx:L42` (calls), `frontend/features/community/community-shell.tsx:L50` (calls), `frontend/features/community/community-board.tsx:L8` (imports), `frontend/features/community/community-shell.tsx:L20` (contains)
- `community-board.tsx` (`frontend/features/community/community-board.tsx:L1`) → `frontend/features/community/community-board.tsx:L26` (re_exports), `frontend/app/(app)/ai/community/me/page.tsx:L2` (imports_from), `frontend/app/(app)/ai/community/notifications/page.tsx:L2` (imports_from), `frontend/app/(app)/ai/community/page.tsx:L2` (imports_from), `frontend/app/(app)/ai/community/people/[id]/page.tsx:L2` (imports_from), `frontend/app/(app)/ai/community/posts/[id]/edit/page.tsx:L2` (imports_from), `frontend/app/(app)/ai/community/posts/[id]/page.tsx:L3` (imports_from), `frontend/features/community/community-board.tsx:L10` (imports_from), `frontend/features/community/community-board.tsx:L11` (imports_from), `frontend/features/community/community-board.tsx:L3` (imports_from), `frontend/features/community/community-board.tsx:L4` (imports_from), `frontend/features/community/community-board.tsx:L8` (imports_from), `frontend/features/community/community-board.tsx:L9` (imports_from), `frontend/tests/features/community-board-bot.test.tsx:L76` (imports_from), `frontend/tests/features/community-board-composer.test.tsx:L73` (imports_from), `frontend/tests/features/community-board-guest-gate.test.tsx:L59` (imports_from), `frontend/tests/features/community-board-inline-actions.test.tsx:L51` (imports_from), `frontend/features/community/community-board.tsx:L18` (contains), `frontend/features/community/community-board.tsx:L28` (contains), `frontend/features/community/community-board.tsx:L38` (contains)
- `CommunityPostDetailView` (`frontend/features/community/community-board.tsx:L18`) → `frontend/features/community/community-board.tsx:L47` (calls), `frontend/features/community/community-board.tsx:L23` (calls), `frontend/features/community/community-board.tsx:L20` (imports_from), `frontend/features/community/community-board.tsx:L18` (contains)
- `CommunityBoard()` (`frontend/features/community/community-board.tsx:L28`) → `frontend/app/(app)/ai/community/me/page.tsx:L9` (calls), `frontend/app/(app)/ai/community/notifications/page.tsx:L10` (calls), `frontend/app/(app)/ai/community/page.tsx:L11` (calls), `frontend/app/(app)/ai/community/people/[id]/page.tsx:L10` (calls), `frontend/app/(app)/ai/community/posts/[id]/edit/page.tsx:L10` (calls), `frontend/app/(app)/ai/community/posts/[id]/page.tsx:L14` (calls), `frontend/features/community/community-board.tsx:L29` (calls), `frontend/features/community/community-board.tsx:L32` (calls), `frontend/features/community/community-board.tsx:L33` (calls), `frontend/app/(app)/ai/community/me/page.tsx:L2` (imports), `frontend/app/(app)/ai/community/notifications/page.tsx:L2` (imports), `frontend/app/(app)/ai/community/page.tsx:L2` (imports), `frontend/app/(app)/ai/community/people/[id]/page.tsx:L2` (imports), `frontend/app/(app)/ai/community/posts/[id]/edit/page.tsx:L2` (imports), `frontend/app/(app)/ai/community/posts/[id]/page.tsx:L3` (imports), `frontend/tests/features/community-board-bot.test.tsx:L76` (imports), `frontend/tests/features/community-board-composer.test.tsx:L73` (imports), `frontend/tests/features/community-board-guest-gate.test.tsx:L59` (imports), `frontend/tests/features/community-board-inline-actions.test.tsx:L51` (imports), `frontend/features/community/community-board.tsx:L28` (contains), `docs/architecture/community-domain.md:L9` (references), `docs/architecture/profile-community-overview.md:L39` (references), `docs/architecture/profile-community-overview.md:L59` (references)
- `CommunityBoardChrome()` (`frontend/features/community/community-board.tsx:L38`) → `frontend/features/community/community-board.tsx:L33` (calls), `frontend/features/community/community-board.tsx:L39` (calls), `frontend/features/community/community-board.tsx:L46` (calls), `frontend/features/community/community-board.tsx:L47` (calls), `frontend/features/community/community-board.tsx:L53` (calls), `frontend/features/community/community-board.tsx:L59` (calls), `frontend/features/community/community-board.tsx:L68` (calls), `frontend/features/community/community-board.tsx:L38` (contains)
- `community-timeline-view.tsx` (`frontend/features/community/community-timeline-view.tsx:L1`) → `frontend/features/community/community-board.tsx:L9` (imports_from), `frontend/features/community/community-timeline-view.tsx:L10` (imports_from), `frontend/features/community/community-timeline-view.tsx:L3` (imports_from), `frontend/features/community/community-timeline-view.tsx:L4` (imports_from), `frontend/features/community/community-timeline-view.tsx:L5` (imports_from), `frontend/features/community/community-timeline-view.tsx:L6` (imports_from), `frontend/features/community/community-timeline-view.tsx:L7` (imports_from), `frontend/features/community/community-timeline-view.tsx:L8` (imports_from), `frontend/features/community/community-timeline-view.tsx:L9` (imports_from), `frontend/features/community/community-timeline-view.tsx:L12` (contains)
- `CommunityTimelineView()` (`frontend/features/community/community-timeline-view.tsx:L12`) → `frontend/features/community/community-board.tsx:L59` (calls), `frontend/features/community/community-timeline-view.tsx:L105` (calls), `frontend/features/community/community-timeline-view.tsx:L107` (calls), `frontend/features/community/community-timeline-view.tsx:L115` (calls), `frontend/features/community/community-timeline-view.tsx:L13` (calls), `frontend/features/community/community-timeline-view.tsx:L143` (calls), `frontend/features/community/community-timeline-view.tsx:L158` (calls), `frontend/features/community/community-board.tsx:L9` (imports), `frontend/features/community/community-timeline-view.tsx:L12` (contains)
- `community-feed.tsx` (`frontend/features/community/community-feed.tsx:L1`) → `frontend/features/community/community-feed.tsx:L10` (imports_from), `frontend/features/community/community-feed.tsx:L17` (imports_from), `frontend/features/community/community-feed.tsx:L18` (imports_from), `frontend/features/community/community-feed.tsx:L22` (imports_from), `frontend/features/community/community-feed.tsx:L27` (imports_from), `frontend/features/community/community-feed.tsx:L28` (imports_from), `frontend/features/community/community-feed.tsx:L29` (imports_from), `frontend/features/community/community-feed.tsx:L3` (imports_from), `frontend/features/community/community-feed.tsx:L4` (imports_from), `frontend/features/community/community-timeline-view.tsx:L5` (imports_from), `frontend/tests/features/community-feed-cards.test.tsx:L5` (imports_from), `frontend/features/community/community-feed.tsx:L31` (contains), `frontend/features/community/community-feed.tsx:L66` (contains)
- `CommunityFeedProps` (`frontend/features/community/community-feed.tsx:L31`) → `frontend/features/community/community-feed.tsx:L35` (references), `frontend/features/community/community-feed.tsx:L36` (references), `frontend/features/community/community-feed.tsx:L37` (references), `frontend/features/community/community-feed.tsx:L58` (references), `frontend/features/community/community-feed.tsx:L63` (references), `frontend/features/community/community-feed.tsx:L31` (contains)
- `CommunityFeed()` (`frontend/features/community/community-feed.tsx:L66`) → `frontend/features/community/community-feed.tsx:L138` (calls), `frontend/features/community/community-feed.tsx:L161` (calls), `frontend/features/community/community-feed.tsx:L266` (calls), `frontend/features/community/community-feed.tsx:L301` (calls), `frontend/features/community/community-feed.tsx:L304` (calls), `frontend/features/community/community-feed.tsx:L321` (calls), `frontend/features/community/community-timeline-view.tsx:L115` (calls), `frontend/features/community/community-feed.tsx:L113` (contains), `frontend/features/community/community-feed.tsx:L121` (contains), `frontend/features/community/community-timeline-view.tsx:L5` (imports), `frontend/tests/features/community-feed-cards.test.tsx:L5` (imports), `frontend/features/community/community-feed.tsx:L66` (contains)
- `handleSearchInputChange()` (`frontend/features/community/community-feed.tsx:L113`) → `frontend/features/community/community-feed.tsx:L113` (contains)
- `flushSearchSubmit()` (`frontend/features/community/community-feed.tsx:L121`) → `frontend/features/community/community-feed.tsx:L121` (contains)
- `community-helpers.tsx` (`frontend/features/community/community-helpers.tsx:L1`) → `frontend/features/community/community-board.tsx:L26` (re_exports), `frontend/app/(app)/ai/community/posts/[id]/page.tsx:L4` (imports_from), `frontend/app/(app)/ai/community/unavailable/page.tsx:L2` (imports_from), `frontend/features/community/attachment-list.tsx:L8` (imports_from), `frontend/features/community/comment-list.tsx:L27` (imports_from), `frontend/features/community/community-board-context.tsx:L8` (imports_from), `frontend/features/community/community-chat.tsx:L4` (imports_from), `frontend/features/community/community-feed.tsx:L22` (imports_from), `frontend/features/community/community-helpers.tsx:L1` (imports_from), `frontend/features/community/community-helpers.tsx:L11` (imports_from), `frontend/features/community/community-helpers.tsx:L12` (imports_from), `frontend/features/community/community-helpers.tsx:L13` (imports_from), `frontend/features/community/community-helpers.tsx:L14` (imports_from), `frontend/features/community/community-helpers.tsx:L2` (imports_from), `frontend/features/community/community-helpers.tsx:L3` (imports_from), `frontend/features/community/community-helpers.tsx:L4` (imports_from), `frontend/features/community/community-new-post.tsx:L5` (imports_from), `frontend/features/community/community-notifications-view.tsx:L12` (imports_from), `frontend/features/community/community-person-view.tsx:L7` (imports_from), `frontend/features/community/community-post-detail-view.tsx:L38` (imports_from), `frontend/features/community/community-timeline-view.tsx:L10` (imports_from), `frontend/features/community/feed-post-row.tsx:L27` (imports_from), `frontend/features/community/post-composer.tsx:L25` (imports_from), `frontend/features/community/quoted-post-card.tsx:L6` (imports_from), `frontend/features/community/use-community-board-controller.ts:L43` (imports_from), `frontend/features/community/community-helpers.tsx:L107` (contains), `frontend/features/community/community-helpers.tsx:L137` (contains), `frontend/features/community/community-helpers.tsx:L158` (contains), `frontend/features/community/community-helpers.tsx:L16` (contains), `frontend/features/community/community-helpers.tsx:L163` (contains), `frontend/features/community/community-helpers.tsx:L167` (contains), `frontend/features/community/community-helpers.tsx:L17` (contains), `frontend/features/community/community-helpers.tsx:L18` (contains), `frontend/features/community/community-helpers.tsx:L182` (contains), `frontend/features/community/community-helpers.tsx:L19` (contains), `frontend/features/community/community-helpers.tsx:L205` (contains), `frontend/features/community/community-helpers.tsx:L21` (contains), `frontend/features/community/community-helpers.tsx:L225` (contains), `frontend/features/community/community-helpers.tsx:L31` (contains), `frontend/features/community/community-helpers.tsx:L35` (contains), `frontend/features/community/community-helpers.tsx:L39` (contains), `frontend/features/community/community-helpers.tsx:L45` (contains), `frontend/features/community/community-helpers.tsx:L53` (contains), `frontend/features/community/community-helpers.tsx:L67` (contains), `frontend/features/community/community-helpers.tsx:L84` (contains)
- `POLL_MS` (`frontend/features/community/community-helpers.tsx:L16`) → `frontend/features/community/use-community-board-controller.ts:L43` (imports), `frontend/features/community/community-helpers.tsx:L16` (contains)
- `MAX_FILES` (`frontend/features/community/community-helpers.tsx:L17`) → `frontend/features/community/post-composer.tsx:L25` (imports), `frontend/features/community/community-helpers.tsx:L17` (contains)
- `MAX_BYTES` (`frontend/features/community/community-helpers.tsx:L18`) → `frontend/features/community/post-composer.tsx:L25` (imports), `frontend/features/community/community-helpers.tsx:L18` (contains)
- `ACCEPT` (`frontend/features/community/community-helpers.tsx:L19`) → `frontend/features/community/post-composer.tsx:L25` (imports), `frontend/features/community/community-helpers.tsx:L19` (contains)
- `BoardView` (`frontend/features/community/community-helpers.tsx:L21`) → `frontend/features/community/community-board.tsx:L12` (imports), `frontend/features/community/community-board-context.tsx:L8` (imports), `frontend/features/community/use-community-board-controller.ts:L43` (imports), `frontend/features/community/community-helpers.tsx:L21` (contains)
- `statusOf()` (`frontend/features/community/community-helpers.tsx:L31`) → `frontend/features/community/post-composer.tsx:L329` (calls), `frontend/features/community/use-community-board-controller.ts:L393` (calls), `frontend/features/community/post-composer.tsx:L25` (imports), `frontend/features/community/use-community-board-controller.ts:L43` (imports), `frontend/features/community/community-helpers.tsx:L31` (contains)
- `messageOf()` (`frontend/features/community/community-helpers.tsx:L35`) → `frontend/features/community/community-helpers.tsx:L36` (calls), `frontend/features/community/post-composer.tsx:L241` (calls), `frontend/features/community/post-composer.tsx:L338` (calls), `frontend/features/community/use-community-board-controller.ts:L393` (calls), `frontend/features/community/post-composer.tsx:L25` (imports), `frontend/features/community/use-community-board-controller.ts:L43` (imports), `frontend/features/community/community-helpers.tsx:L35` (contains)
- `formatBytes()` (`frontend/features/community/community-helpers.tsx:L39`) → `frontend/features/community/attachment-list.tsx:L53` (calls), `frontend/features/community/post-composer.tsx:L643` (calls), `frontend/features/community/attachment-list.tsx:L8` (imports), `frontend/features/community/post-composer.tsx:L25` (imports), `frontend/features/community/community-helpers.tsx:L39` (contains)
- `looksLikeQuestion()` (`frontend/features/community/community-helpers.tsx:L45`) → `frontend/features/community/community-post-detail-view.tsx:L371` (calls), `frontend/features/community/community-post-detail-view.tsx:L38` (imports), `frontend/features/community/community-helpers.tsx:L45` (contains)
- `plainExcerpt()` (`frontend/features/community/community-helpers.tsx:L53`) → `frontend/features/community/quoted-post-card.tsx:L16` (calls), `frontend/features/community/quoted-post-card.tsx:L6` (imports), `frontend/features/community/community-helpers.tsx:L53` (contains)
- `sameComments()` (`frontend/features/community/community-helpers.tsx:L67`) → `frontend/features/community/community-helpers.tsx:L98` (calls), `frontend/features/community/community-helpers.tsx:L67` (contains)
- `samePostSnapshot()` (`frontend/features/community/community-helpers.tsx:L84`) → `frontend/features/community/community-helpers.tsx:L134` (calls), `frontend/features/community/community-helpers.tsx:L98` (calls), `frontend/features/community/community-helpers.tsx:L84` (contains)
- `mergePostSnapshot()` (`frontend/features/community/community-helpers.tsx:L107`) → `frontend/features/community/community-helpers.tsx:L143` (calls), `frontend/features/community/community-helpers.tsx:L134` (calls), `frontend/features/community/use-community-board-controller.ts:L232` (calls), `frontend/features/community/use-community-board-controller.ts:L43` (imports), `frontend/features/community/community-helpers.tsx:L107` (contains)
- `mergeById()` (`frontend/features/community/community-helpers.tsx:L137`) → `frontend/features/community/community-helpers.tsx:L143` (calls), `frontend/features/community/community-timeline-view.tsx:L143` (calls), `frontend/features/community/use-community-board-controller.ts:L557` (calls), `frontend/features/community/community-timeline-view.tsx:L10` (imports), `frontend/features/community/use-community-board-controller.ts:L43` (imports), `frontend/features/community/community-helpers.tsx:L137` (contains)
- `canDeleteCommunityFeed()` (`frontend/features/community/community-helpers.tsx:L158`) → `frontend/features/community/comment-list.tsx:L110` (calls), `frontend/features/community/community-helpers.tsx:L159` (calls), `frontend/features/community/community-helpers.tsx:L164` (calls), `frontend/features/community/feed-post-row.tsx:L198` (calls), `frontend/features/community/comment-list.tsx:L27` (imports), `frontend/features/community/feed-post-row.tsx:L27` (imports), `frontend/features/community/community-helpers.tsx:L158` (contains)
- `canModerate()` (`frontend/features/community/community-helpers.tsx:L163`) → `frontend/features/community/community-helpers.tsx:L164` (calls), `frontend/features/community/use-community-board-controller.ts:L1116` (calls), `frontend/features/community/use-community-board-controller.ts:L43` (imports), `frontend/features/community/community-helpers.tsx:L163` (contains)
- `CommunityBackLink()` (`frontend/features/community/community-helpers.tsx:L167`) → `frontend/features/community/community-chat.tsx:L13` (calls), `frontend/features/community/community-feed.tsx:L138` (calls), `frontend/features/community/community-new-post.tsx:L14` (calls), `frontend/features/community/community-notifications-view.tsx:L100` (calls), `frontend/features/community/community-person-view.tsx:L37` (calls), `frontend/features/community/community-post-detail-view.tsx:L110` (calls), `frontend/features/community/community-chat.tsx:L4` (imports), `frontend/features/community/community-feed.tsx:L22` (imports), `frontend/features/community/community-new-post.tsx:L5` (imports), `frontend/features/community/community-notifications-view.tsx:L12` (imports), `frontend/features/community/community-person-view.tsx:L7` (imports), `frontend/features/community/community-post-detail-view.tsx:L38` (imports), `frontend/features/community/community-helpers.tsx:L167` (contains)
- `CommunityLoading()` (`frontend/features/community/community-helpers.tsx:L182`) → `frontend/app/(app)/ai/community/posts/[id]/page.tsx:L13` (calls), `frontend/features/community/community-board.tsx:L23` (calls), `frontend/features/community/community-feed.tsx:L301` (calls), `frontend/features/community/community-helpers.tsx:L186` (calls), `frontend/features/community/community-person-view.tsx:L34` (calls), `frontend/features/community/community-post-detail-view.tsx:L129` (calls), `frontend/app/(app)/ai/community/posts/[id]/page.tsx:L4` (imports), `frontend/features/community/community-board.tsx:L12` (imports), `frontend/features/community/community-feed.tsx:L22` (imports), `frontend/features/community/community-person-view.tsx:L7` (imports), `frontend/features/community/community-post-detail-view.tsx:L38` (imports), `frontend/features/community/community-helpers.tsx:L182` (contains)
- `CommunityUnavailable()` (`frontend/features/community/community-helpers.tsx:L205`) → `frontend/app/(app)/ai/community/unavailable/page.tsx:L9` (calls), `frontend/features/community/community-board.tsx:L29` (calls), `frontend/features/community/community-helpers.tsx:L216` (calls), `frontend/app/(app)/ai/community/unavailable/page.tsx:L2` (imports), `frontend/features/community/community-board.tsx:L12` (imports), `frontend/features/community/community-helpers.tsx:L205` (contains)
- `FeedEmpty()` (`frontend/features/community/community-helpers.tsx:L225`) → `frontend/features/community/community-feed.tsx:L304` (calls), `frontend/features/community/community-helpers.tsx:L238` (calls), `frontend/features/community/community-feed.tsx:L22` (imports), `frontend/features/community/community-helpers.tsx:L225` (contains)
- `use-community-board-controller.ts` (`frontend/features/community/use-community-board-controller.ts:L1`) → `frontend/features/community/community-board-context.tsx:L4` (imports_from), `frontend/features/community/use-community-board-controller.ts:L3` (imports_from), `frontend/features/community/use-community-board-controller.ts:L31` (imports_from), `frontend/features/community/use-community-board-controller.ts:L32` (imports_from), `frontend/features/community/use-community-board-controller.ts:L4` (imports_from), `frontend/features/community/use-community-board-controller.ts:L41` (imports_from), `frontend/features/community/use-community-board-controller.ts:L42` (imports_from), `frontend/features/community/use-community-board-controller.ts:L43` (imports_from), `frontend/features/community/use-community-board-controller.ts:L5` (imports_from), `frontend/features/community/use-community-board-controller.ts:L52` (imports_from), `frontend/features/community/use-community-board-controller.ts:L53` (imports_from), `frontend/features/community/use-community-board-controller.ts:L6` (imports_from), `frontend/features/community/use-community-board-controller.ts:L1182` (contains), `frontend/features/community/use-community-board-controller.ts:L55` (contains)
- `useCommunityBoardController()` (`frontend/features/community/use-community-board-controller.ts:L55`) → `frontend/features/community/community-board-context.tsx:L21` (calls), `frontend/features/community/use-community-board-controller.ts:L1035` (calls), `frontend/features/community/use-community-board-controller.ts:L1116` (calls), `frontend/features/community/use-community-board-controller.ts:L187` (calls), `frontend/features/community/use-community-board-controller.ts:L223` (calls), `frontend/features/community/use-community-board-controller.ts:L227` (calls), `frontend/features/community/use-community-board-controller.ts:L232` (calls), `frontend/features/community/use-community-board-controller.ts:L300` (calls), `frontend/features/community/use-community-board-controller.ts:L303` (calls), `frontend/features/community/use-community-board-controller.ts:L307` (calls), `frontend/features/community/use-community-board-controller.ts:L316` (calls), `frontend/features/community/use-community-board-controller.ts:L353` (calls), `frontend/features/community/use-community-board-controller.ts:L361` (calls), `frontend/features/community/use-community-board-controller.ts:L393` (calls), `frontend/features/community/use-community-board-controller.ts:L484` (calls), `frontend/features/community/use-community-board-controller.ts:L496` (calls), `frontend/features/community/use-community-board-controller.ts:L557` (calls), `frontend/features/community/use-community-board-controller.ts:L58` (calls), `frontend/features/community/use-community-board-controller.ts:L59` (calls), `frontend/features/community/use-community-board-controller.ts:L612` (calls), `frontend/features/community/use-community-board-controller.ts:L680` (calls), `frontend/features/community/use-community-board-controller.ts:L685` (calls), `frontend/features/community/use-community-board-controller.ts:L719` (calls), `frontend/features/community/use-community-board-controller.ts:L759` (calls), `frontend/features/community/use-community-board-controller.ts:L818` (calls), `frontend/features/community/use-community-board-controller.ts:L843` (calls), `frontend/features/community/use-community-board-controller.ts:L871` (calls), `frontend/features/community/use-community-board-controller.ts:L885` (calls), `frontend/features/community/use-community-board-controller.ts:L906` (calls), `frontend/features/community/use-community-board-controller.ts:L94` (calls), `frontend/features/community/use-community-board-controller.ts:L940` (calls), `frontend/features/community/use-community-board-controller.ts:L954` (calls), `frontend/features/community/use-community-board-controller.ts:L991` (calls), `frontend/features/community/use-community-board-controller.ts:L118` (references), `frontend/features/community/community-board-context.tsx:L4` (imports), `frontend/features/community/use-community-board-controller.ts:L55` (contains)
- `CommunityBoardController` (`frontend/features/community/use-community-board-controller.ts:L1182`) → `frontend/features/community/community-board-context.tsx:L4` (imports), `frontend/features/community/use-community-board-controller.ts:L1182` (contains)

---

## Summary

- Files cataloged: 10
- Unique symbols: 59
- Quick lookup: 59 symbols indexed above.
- Source: `graphify-out/graph.json` (rebuild with `graphify update .`)

