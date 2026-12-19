"use client";

/**
 * from-app-note — the RECEIVER-side indicator on the website.
 *
 * The formulas pages are prerendered (force-static), so the query string is
 * not available to the server component. This small client component reads it
 * after hydration and shows a short "opened from the app" strip when the URL
 * carries `from=app` (the app sent this link) or `app=1` (an app-verified link
 * that offers the in-app handoff back).
 */

import { useSyncExternalStore } from "react";
import { Smartphone } from "lucide-react";
import { isAndroidNativeShell } from "@/lib/native-android";

const EMPTY_SUB = () => () => {};
type AppNoteMode = "in-app" | "from-app" | "verified" | null;

function readAppNoteMode(): AppNoteMode {
  if (isAndroidNativeShell()) return "in-app";
  const params = new URLSearchParams(window.location.search);
  if (params.get("from") === "app") return "from-app";
  if (params.get("app") === "1") return "verified";
  return null;
}

export function FromAppNote() {
  const mode = useSyncExternalStore(EMPTY_SUB, readAppNoteMode, () => null as AppNoteMode);

  if (!mode) return null;

  const label =
    mode === "in-app"
      ? "You are viewing this inside the Verner app"
      : mode === "from-app"
        ? "Opened from the Verner app"
        : "App-verified link · you can continue in the app below";

  return (
    <p className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/30 px-3 py-1 text-[11px] font-semibold text-muted-foreground print:hidden">
      <Smartphone className="h-3 w-3" />
      {label}
    </p>
  );
}
