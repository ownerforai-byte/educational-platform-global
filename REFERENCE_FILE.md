# REFERENCE_FILE — Code Symbol & Cross-Reference Catalog

Generated from `graphify-out/graph.json` (39920 symbols, 99799 links).
Regenerate: `node scripts/build-reference.mjs --files <path1>,<path2>`
Rule: update this file after every audit/edit (see AGENTS.md "Reference File Rule").

---

## 🔍 Quick Symbol Lookup (definition location)
Find where any symbol is defined: `symbol → file:L#`. Sorted alphabetically.

| Symbol | Kind | Defined at |
|---|---|---|
| `areAppNotificationsEnabled()` | function | `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L42` |
| `EnableNotificationsSheet.kt` | file | `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L1` |
| `EnableNotificationsSheet()` | function | `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L86` |
| `openAppNotificationSettings()` | function | `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L56` |

---

## 📁 Per-File Symbol Layout (start–end lines)

### `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt` — 4 symbols
| Symbol | Kind | Lines |
|---|---|---|
| `EnableNotificationsSheet.kt` | file | L1–L41 |
| `areAppNotificationsEnabled()` | function | L42–L55 |
| `openAppNotificationSettings()` | function | L56–L85 |
| `EnableNotificationsSheet()` | function | L86–L243 |

---

## 🔗 Cross-References (where each symbol is used — blast radius)
For each symbol: definition → all places that reference/call/import it.
Format: `symbol (file:L#)` → `file:L# (relation)`, ...

- `EnableNotificationsSheet.kt` (`android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L1`) → `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L42` (contains), `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L56` (contains), `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L86` (contains)
- `areAppNotificationsEnabled()` (`android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L42`) → `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L99` (calls), `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L42` (references), `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L42` (contains)
- `openAppNotificationSettings()` (`android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L56`) → `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L159` (calls), `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L56` (references), `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L56` (contains)
- `EnableNotificationsSheet()` (`android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L86`) → `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L86` (references), `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L159` (calls), `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L99` (calls), `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L86` (contains), `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/common/EnableNotificationsSheet.kt:L120` (calls)

---

## Summary

- Files cataloged: 1
- Unique symbols: 4
- Quick lookup: 4 symbols indexed above.
- Source: `graphify-out/graph.json` (rebuild with `graphify update .`)

