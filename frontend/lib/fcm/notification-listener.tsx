"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  inferCategoryFromKind,
  pushNotification,
  type NotificationCategory,
} from "@/lib/notifications";
import { useAuth } from "@/providers/auth-provider";
import { isFcmConfigured } from "./config";
import { logFcmResult, registerFcmToken, syncFcmToken } from "./register-token";
import { startFcmTokenRefresh } from "./token-refresh";
import { bindAndroidNativeFcmBridge } from "./android-native-bridge";
import { isAndroidNativeShell } from "@/lib/native-android";
import { SOCIAL_NOTIFICATION_REFRESH_EVENT } from "@/lib/hooks/use-social-notification-unread";

function deepLinkFromPayload(data: Record<string, string> | undefined): string | null {
  if (!data) return null;
  const raw = data.deepLink || data.url || data.click_action || "";
  if (!raw) return null;
  try {
    if (raw.startsWith("http")) {
      const url = new URL(raw);
      return url.pathname + url.search + url.hash;
    }
  } catch {
    return null;
  }
  return raw.startsWith("/") && !raw.startsWith("//") ? raw : `/${raw.replace(/^\/+/, "")}`;
}

function normalizeDeepLink(pathname: string | null | undefined): string {
  if (!pathname || !pathname.startsWith("/") || pathname.startsWith("//")) {
    return "/home/member";
  }
  return /^\/welcome\/(?:approved|rejected|pending|denied)(?:[/?#]|$)/.test(pathname)
    ? "/home/member"
    : pathname;
}

function socialKindFromPayload(data: Record<string, string>): string | null {
  const raw = data.metadata;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { socialKind?: string };
    return typeof parsed.socialKind === "string" ? parsed.socialKind : null;
  } catch {
    return null;
  }
}

export function FcmNotificationListener() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    bindAndroidNativeFcmBridge();
  }, []);

  useEffect(() => {
    if (!isFcmConfigured() || isLoading || isAndroidNativeShell() || !user) return;

    void registerFcmToken({
      deepLink: normalizeDeepLink(window.location.pathname),
    }).then((result) => logFcmResult("register", result));

    return startFcmTokenRefresh({
      deepLink: () => normalizeDeepLink(window.location.pathname),
    });
  }, [user, isLoading]);

  useEffect(() => {
    if (!isFcmConfigured() || isLoading || isAndroidNativeShell() || !user) return;
    void syncFcmToken({ deepLink: normalizeDeepLink(pathname) }).then((result) =>
      logFcmResult("sync", result),
    );
  }, [user, isLoading, pathname]);

  useEffect(() => {
    if (!isFcmConfigured() || isAndroidNativeShell()) return;
    let unsub: (() => void) | undefined;
    let cancelled = false;

    void (async () => {
      try {
        const [{ onMessage }, { getFirebaseMessaging }] = await Promise.all([
          import("firebase/messaging"),
          import("./firebase-app"),
        ]);
        const messaging = await getFirebaseMessaging();
        if (!messaging || cancelled) return;

        unsub = onMessage(messaging, (payload) => {
          const step = (run: () => void) => {
            try {
              run();
            } catch {
              return;
            }
          };

          const title = payload.notification?.title ?? "Ravikisan's Platform";
          const body = payload.notification?.body ?? "Open the app to continue.";
          const data = (payload.data ?? {}) as Record<string, string>;
          const deepLink = normalizeDeepLink(deepLinkFromPayload(data));
          const id = `fcm:${data.requestId ?? data.kind ?? Date.now()}`;
          const category: NotificationCategory =
            data.category &&
            (["curriculum", "ai", "account", "system"] as const).includes(
              data.category as NotificationCategory,
            )
              ? (data.category as NotificationCategory)
              : inferCategoryFromKind(data.kind);

          step(() => {
            pushNotification({
              id,
              category,
              title,
              body,
              href: deepLink,
              actionLabel: data.actionLabel || "Open",
            });
          });

          if (socialKindFromPayload(data)) {
            step(() => {
              window.dispatchEvent(new Event(SOCIAL_NOTIFICATION_REFRESH_EVENT));
            });
          }

          step(() => {
            toast(title, {
              description: body,
              action: {
                label: "Open",
                onClick: () => router.push(deepLink),
              },
            });
          });
        });
      } catch {
        return;
      }
    })();

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [router]);

  return null;
}
