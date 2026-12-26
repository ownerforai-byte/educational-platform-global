"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AlertCircle, Check, RefreshCw, WifiOff, X } from "lucide-react";

export interface WebAppErrorDetail {
  message: string;
  kind?: "offline" | "server" | "auth" | "generic";
}

const SERVER_UNREACHABLE_RE =
  /(server\s*unreachable|internal\s*server|service[_\s]*unavailable|bad\s*gateway|gateway\s*timeout|could\s*not\s*reach\s*server|\b50[0-9]\b)/i;

function isServerUnreachableError(detail?: WebAppErrorDetail | null): boolean {
  if (!detail) return false;
  if (detail.kind === "server") return true;
  return SERVER_UNREACHABLE_RE.test(detail.message ?? "");
}

export function emitAppError(message: string, kind: WebAppErrorDetail["kind"] = "generic") {
  if (typeof window === "undefined") return;
  if (isServerUnreachableError({ message, kind })) return;
  window.dispatchEvent(new CustomEvent<WebAppErrorDetail>("rn:app-error", { detail: { message, kind } }));
}

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function GlobalErrorBanner() {
  const online = useSyncExternalStore(
    subscribeOnline,
    () => (typeof navigator !== "undefined" ? navigator.onLine : true),
    () => true,
  );
  const [error, setError] = useState<WebAppErrorDetail | null>(null);

  useEffect(() => {
    const onOnline = () => {
      setError((prev) => (prev?.kind === "offline" ? null : prev));
    };
    const onAppError = (evt: Event) => {
      const detail = (evt as CustomEvent<WebAppErrorDetail>).detail;
      if (!detail?.message || isServerUnreachableError(detail)) return;
      setError(detail);
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("rn:app-error", onAppError);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("rn:app-error", onAppError);
    };
  }, []);

  const showOffline = !online;
  if (!showOffline && !error) return null;

  const message = showOffline ? "No internet connection" : error?.message ?? "Something went wrong";

  return (
    <div className="rn-error-banner sticky top-0 z-[100] w-full bg-red-600 text-white shadow-md">
      <div className="mx-auto flex max-w-5xl items-center gap-2.5 px-3 py-2.5 sm:px-4">
        {showOffline ? (
          <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span className="flex-1 text-xs font-bold leading-snug sm:text-sm truncate">{message}</span>
        <Link
          href="/downloads"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/35 bg-white/20 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-white/30 transition"
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          Downloads
        </Link>
        <button
          type="button"
          onClick={() => {
            setError(null);
            window.location.reload();
          }}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/35 bg-white/20 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-white/30 transition"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Retry
        </button>
        {!showOffline && (
          <button
            type="button"
            onClick={() => setError(null)}
            className="p-1 text-white/80 hover:text-white"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
