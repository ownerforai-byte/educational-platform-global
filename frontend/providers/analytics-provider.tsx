"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";

/**
 * Product analytics (architecture phase 6 — PostHog).
 *
 * Opt-in: renders nothing and loads nothing unless NEXT_PUBLIC_POSTHOG_KEY is
 * set. Events go to the same-origin `/ingest` rewrite (next.config.mjs), so the
 * strict CSP `connect-src 'self'` keeps working and ad-blockers don't skew
 * counts. Privacy defaults: Do-Not-Track honoured, no session recording, no
 * autocapture of input values, users identified by opaque id only (no email).
 */
type PostHog = typeof import("posthog-js").default;

export function AnalyticsProvider() {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const pathname = usePathname();
  const { user } = useAuth();
  const ph = useRef<PostHog | null>(null);

  useEffect(() => {
    if (!key || ph.current) return;
    let cancelled = false;
    void import("posthog-js").then(({ default: posthog }) => {
      if (cancelled) return;
      posthog.init(key, {
        api_host: "/ingest",
        ui_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.posthog.com",
        person_profiles: "identified_only",
        capture_pageview: false,
        disable_session_recording: true,
        respect_dnt: true,
        mask_all_text: false,
        autocapture: { dom_event_allowlist: ["click", "submit"] },
      });
      ph.current = posthog;
      posthog.capture("$pageview");
    });
    return () => {
      cancelled = true;
    };
  }, [key]);

  useEffect(() => {
    ph.current?.capture("$pageview");
  }, [pathname]);

  useEffect(() => {
    const posthog = ph.current;
    if (!posthog) return;
    if (user?.id) posthog.identify(String(user.id));
    else posthog.reset();
  }, [user?.id]);

  return null;
}
