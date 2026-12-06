# Mistake Identifier

Known mistakes and pitfalls in this repository, recorded so future agents verify them FIRST before repeating the same errors.

Each entry: what was assumed, what was actually true, and the check that would have caught it.

---

## Build & verification

### M1. Declaring a build "done" from a piped exit code
- **Mistake:** Treating `./gradlew ... | tail` exit 0 as build success.
- **Reality:** The pipe masks Gradle's real exit code (a FAILED build reported exit 0). Also, a background task's wrapper "exit code 0" does NOT mean the build passed.
- **Check first:** Redirect output to a log, append `echo "GRADLE_EXIT=$?"`, then read the log for `BUILD SUCCESSFUL` / `BUILD FAILED` and any `e:` lines.

### M2. Blaming code for environment failures (or vice versa)
- **Mistake:** Either "fixing" correct code after a KSP/daemon error, or dismissing a real compile error as flakiness.
- **Reality:** This machine's Gradle/KSP fails intermittently (`FileAlreadyExistsException` / `NoSuchFileException` under `app/build/generated/ksp/`, `daemon has been stopped: stop command received`, `Unable to delete app/build` while another build holds files).
- **Check first:** If the error names `kspCaches`, `byRounds`, generated Hilt files, or a daemon stop with no `e:` line in your own files, it is environmental. If it names a file/line with `Unresolved reference`, it is a real code bug.

### M3. Using `shellState`/later-declared values before their declaration
- **Mistake:** A `LaunchedEffect` near the top of `RnNavHost` referenced `shellState`, declared ~100 lines later.
- **Reality:** Kotlin has no hoisting for locals; this fails with `Unresolved reference 'shellState'`.
- **Check first:** In Composable functions, grep the symbol's first declaration line vs its first use.

### M4. `listOf(a to b, c to d)` inferring `Serializable`
- **Mistake:** Destructuring pairs from a mixed `listOf(... to ...)` failed with "Destructuring of type 'java.io.Serializable' requires operator function 'component1()'".
- **Reality:** In this codebase the inference collapsed to a common supertype instead of `Pair`.
- **Check first:** Use an explicit `data class` for heterogeneous small records instead of `to` pairs.

### M5. Missing imports after building UI by hand
- **Mistake:** Referenced `Row`, `Alignment`, `Arrangement`, `KeyboardActions` without imports; the build failed on unresolved references.
- **Check first:** After composing a new UI block, grep each capitalized identifier against the file's imports before building.

---

## Cross-app / scope

### M6. Assuming a screenshot's UI exists in this codebase
- **Mistake:** Searching for "SP Shop", "AI Memory", "My QR Code", "Sikhya" etc. and finding nothing - the attached screenshots came from a different app version/product.
- **Check first:** Before restyling "like the screenshot", grep 2-3 distinctive strings from it across `frontend/`, `android-native/`, `packages/`. If they don't exist, map the screenshot's intent onto real screens and say so.

### M7. Touching another agent's in-flight work
- **Mistake:** Batch-committing the working tree swept another agent's unfinished files into a commit; deleting/clean-building while they held `app/build` files also failed.
- **Check first:** `git status` before commit; if a parallel session is active, commit only your own paths, and expect `clean` to fail while they build. Never revert their files; at most add the minimal one-line fix (e.g. a missing import) and report it.

### M8. Deleting before understanding the intent
- **Mistake:** Removed the entrance landing pages + words collection, then the user clarified they only wanted footer link changes - everything had to be restored.
- **Check first:** For "remove/rename" requests, change the smallest thing that satisfies the request (a label, a link) and confirm the rest is unintended before deleting files.

### M9. Overriding a content guard silently
- **Mistake:** `npm run content:build` refused with "647 shipped note(s) would lose authored teaching lines".
- **Check first:** This is the build's own data-loss guard. Diff the regenerated corpus against HEAD (short labels were replaced by expanded paragraphs, not lost) and get the user's decision before passing `--allow-note-loss`.

---

## Auth & configuration

### M10. The app's Firebase API key can be expired
- **Mistake:** Assuming app sign-in failures are code bugs.
- **Reality:** The emulator showed "An internal error has occurred. [ API key expired ]" - the Android `google-services.json` carried an expired key (`AIzaSyDm…`) while the web env has the live one (`AIzaSyAW…`), same project `rn01-af00b`.
- **Check first:** Compare the first 8 chars of the keys (`android-native/app/google-services.json` vs `frontend/.env.local`). The file is gitignored; CI fills it from the `GOOGLE_SERVICES_JSON` secret - so the SECRET, not the repo, must be updated for builds from CI.

### M11. "Something went wrong." is the SERVER's generic handler
- **Mistake:** Treating it as a client/Compose error.
- **Reality:** It is `backend/src/middleware/error-handler.ts`'s fallback for any exception escaping a route (e.g. `/api/auth/login` returned 500 after a successful Firebase sign-in).
- **Check first:** `adb logcat` for `okhttp.OkHttpClient` request/response lines - a 500 on an API URL means the server, not the app. Reproduce with `curl` against `https://harindrasah.com.np/api/...`.

### M12. Emulator `screencap` can return black frames
- **Mistake:** Assuming the app blocks screenshots (`FLAG_SECURE`) when captures are black.
- **Reality:** Even the launcher captured black - the emulator's GPU output has no frames for `screencap`.
- **Check first:** Capture the launcher/home too. If it's also black, it's the emulator; verify UI through `uiautomator dump` (and remember Git Bash mangles `/sdcard` paths - prefix `MSYS_NO_PATHCONV=1`).

---

## Naming

### M13. Guessing product names from screenshots
- **Mistake:** Interpreting "Navy Study Platform / CE / IUE" literally.
- **Reality:** These were the user's speech-to-text renderings of "NEB Study Platform", "CEE" and "IOE".
- **Check first:** Cross-check odd names against the repository's real brand/route names before searching or creating anything.
