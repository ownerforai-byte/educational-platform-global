# Baseline the working tree, then fix the `ndroid-native` path reference

## Context

An earlier note cites `ndroid-native/app/build.gradle.kts`, which does not exist in this repo; the real path is `android-native/app/build.gradle.kts`. Before editing anything we need a recorded baseline of what is already dirty, and every dirty path must be labelled, so pre-existing churn is never mistaken for our work later.

## Baseline commands (repo root, before any edit)

Run and keep the raw output of: `git status --porcelain=v1`, `git diff --stat`, `git diff --check`.
