"use client";

import { useFirebaseTokenRefresh } from "@/lib/firebase/token-refresh";

/**
 * Provider that enables automatic Firebase ID token refresh throughout the app.
 *
 * Place this provider inside the AuthProvider so Firebase auth is initialized.
 * The hook will gracefully skip if Firebase is not configured.
 */
export function FirebaseTokenRefreshProvider({ children }: { children: React.ReactNode }) {
  // This hook runs the token refresh logic on mount and cleanup
  useFirebaseTokenRefresh();

  return <>{children}</>;
}
