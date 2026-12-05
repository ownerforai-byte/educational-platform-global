"use client";

import { useEffect, useRef } from "react";
import { firebaseRefreshIdToken, isFirebaseAuthEnabled } from "./client-auth";
import { getStoredToken } from "@/lib/api-client";

/**
 * Configuration for Firebase ID token refresh behavior.
 * - REFRESH_INTERVAL_MS: How often to check if token needs refresh (10 minutes)
 * - REFRESH_THRESHOLD_MS: How long before token expiry to trigger refresh (55 minutes = 5 min before 60 min expiry)
 */
const REFRESH_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes
const REFRESH_THRESHOLD_MS = 55 * 60 * 1000; // 55 minutes

/**
 * Extract exp claim from a JWT token.
 * Returns the expiration time in milliseconds, or null if parsing fails.
 */
function getTokenExpiry(token: string | null): number | null {
  if (!token) return null;
  try {
    // JWT format: header.payload.signature
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    // Decode payload (add padding if needed)
    const payload = parts[1];
    const padded = payload + "=".repeat((4 - (payload.length % 4)) % 4);
    const decoded = JSON.parse(atob(padded));

    // exp is in seconds, convert to milliseconds
    return decoded.exp ? decoded.exp * 1000 : null;
  } catch {
    return null;
  }
}

/**
 * Check if a token is expiring soon (within threshold).
 * Returns true if the token expires within REFRESH_THRESHOLD_MS from now.
 */
function isTokenExpiringSoon(token: string | null): boolean {
  if (!token) return false;
  const expiry = getTokenExpiry(token);
  if (!expiry) return false;
  const now = Date.now();
  const timeUntilExpiry = expiry - now;
  return timeUntilExpiry < REFRESH_THRESHOLD_MS;
}

/**
 * React hook for automatic Firebase ID token refresh.
 *
 * This hook sets up an interval that periodically checks if the Firebase ID token
 * is expiring soon and refreshes it before expiry. The refresh happens every 10 minutes,
 * and tokens are refreshed if they will expire within 55 minutes (5 minutes before the
 * 60-minute expiry window).
 *
 * Features:
 * - Graceful error handling: logs failures but doesn't crash the app
 * - Automatic cleanup: clears interval on unmount
 * - Fallback support: if Firebase is unavailable, silently skips
 * - Debug/info/warn logging for monitoring token refresh attempts
 *
 * Usage:
 * ```tsx
 * function MyComponent() {
 *   useFirebaseTokenRefresh();
 *   return <div>Content</div>;
 * }
 * ```
 *
 * Or place in the root layout to enable token refresh globally:
 * ```tsx
 * export default function RootLayout({ children }) {
 *   useFirebaseTokenRefresh();
 *   return <html>...</html>;
 * }
 * ```
 */
export function useFirebaseTokenRefresh(): void {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastRefreshAttemptRef = useRef<number>(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;

    // Skip if Firebase is not enabled
    if (!isFirebaseAuthEnabled()) {
      if (process.env.NODE_ENV !== "production") {
        console.debug("[firebase-token-refresh] Firebase not enabled, skipping token refresh");
      }
      return;
    }

    /**
     * Attempt to refresh the Firebase ID token if it's expiring soon.
     * Logs at debug level for attempts, info for success, and warn for failures.
     */
    const refreshIfNeeded = async () => {
      if (!isMountedRef.current) return;

      const now = Date.now();
      const currentToken = getStoredToken();

      // Check if token is expiring soon
      if (!isTokenExpiringSoon(currentToken)) {
        return;
      }

      // Throttle refresh attempts (don't hammer the refresh endpoint)
      if (now - lastRefreshAttemptRef.current < 30 * 1000) {
        return;
      }

      lastRefreshAttemptRef.current = now;

      try {
        if (process.env.NODE_ENV !== "production") {
          console.debug(
            `[firebase-token-refresh] Token expiring soon, refreshing (attempt at ${new Date(now).toISOString()})`
          );
        }

        const newToken = await firebaseRefreshIdToken();

        if (!isMountedRef.current) return;

        if (newToken) {
          // Log successful refresh
          const expiryTime = getTokenExpiry(newToken);
          const expiryDate = expiryTime ? new Date(expiryTime).toISOString() : "unknown";
          console.info(
            `[firebase-token-refresh] Token refreshed successfully (new expiry: ${expiryDate})`
          );
        } else {
          // Firebase has no current user or couldn't get token
          if (process.env.NODE_ENV !== "production") {
            console.debug("[firebase-token-refresh] No Firebase user available, skipping refresh");
          }
        }
      } catch (err) {
        if (!isMountedRef.current) return;

        // Log the error but don't throw — let the app continue with the old token
        console.warn(
          "[firebase-token-refresh] Failed to refresh Firebase token:",
          err instanceof Error ? err.message : String(err)
        );

        // The app will fall back to Supabase session in the next request if needed
      }
    };

    // Initial check on mount
    void refreshIfNeeded();

    // Set up periodic checks
    intervalRef.current = setInterval(() => {
      void refreshIfNeeded();
    }, REFRESH_INTERVAL_MS);

    // Cleanup on unmount
    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);
}
