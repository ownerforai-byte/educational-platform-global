"use client";

/**
 * open-in-app-button — the website-side SENDER of the web ↔ app handoff.
 *
 * Rendered on /formulas (and /formulas/{subject}) only when the URL carries
 * `?app=1`, i.e. when the user arrived from the native app's verified link.
 * Tapping it mints a short-lived single-use code for the current path and
 * opens `rn://app/open?code=…`; the app receiver redeems the code with the
 * backend and navigates straight to the path (no second restriction check,
 * because a verified code already proves the account's tier).
 *
 * The reverse direction lives in the app: tapping the address line in the
 * native WebView strip opens the website bridge with `from=app`.
 */

import { useState, useSyncExternalStore } from "react";
import { Smartphone } from "lucide-react";
import { mintWebAppHandoff } from "@/lib/api/auth";
import { hasLevel } from "@/lib/core/access-level";
import { isAndroidNativeShell } from "@/lib/native-android";
import { useSession } from "@/features/auth/hooks/use-session";

const EMPTY_SUB = () => () => {};

export function OpenInAppButton({ path }: { path: string }) {
  const { user } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Inside the app's own WebView the handoff would be circular — hide it.
  const inNativeApp = useSyncExternalStore(EMPTY_SUB, isAndroidNativeShell, () => false);

  // Verified links are carried by plus / pro / owner; anyone else keeps the
  // plain web page (the mint endpoint would 401 anyway).
  if (inNativeApp || !user || !hasLevel(user, "plus")) return null;

  const open = async () => {
    setBusy(true);
    setError(null);
    try {
      const { deepLink } = await mintWebAppHandoff(path);
      window.location.href = deepLink;
    } catch {
      setError("Could not reach the app. Open it and try again.");
      setBusy(false);
    }
  };

  return (
    <div className="print:hidden">
      <button
        type="button"
        onClick={open}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 disabled:opacity-60"
      >
        <Smartphone className="h-3.5 w-3.5" />
        {busy ? "Opening the app…" : "Continue in the app"}
      </button>
      {error && <p className="mt-1.5 text-[11px] text-destructive">{error}</p>}
    </div>
  );
}
