# Firebase ID Token Auto-Refresh

## Overview

The `useFirebaseTokenRefresh()` hook provides automatic Firebase ID token refresh to prevent users from being silently logged out after 1 hour.

## How It Works

1. **Initialization**: The hook starts on component mount and sets up a 10-minute interval
2. **Token Check**: Every 10 minutes, the hook checks if the Firebase ID token is expiring soon (within 55 minutes of expiry)
3. **Refresh**: If the token is expiring soon, it calls `firebase.auth().currentUser.getIdToken(true)` to force a refresh
4. **Logging**: 
   - Debug logs: Refresh attempts (dev only)
   - Info logs: Successful refreshes with new expiry time
   - Warn logs: Refresh failures (app continues with cached token)
5. **Cleanup**: On component unmount, the interval is cleared

## Token Lifetime

- **Firebase ID Token**: Expires after 60 minutes
- **Refresh Threshold**: 55 minutes (5 minutes before expiry)
- **Check Interval**: 10 minutes
- **Refresh Throttle**: 30 seconds (prevents hammering the endpoint)

## Integration

The hook is integrated via `FirebaseTokenRefreshProvider` in the root layout:

```tsx
// frontend/app/layout.tsx
<AuthProvider>
  <FirebaseTokenRefreshProvider>
    <CreditProvider>
      {/* rest of app */}
    </CreditProvider>
  </FirebaseTokenRefreshProvider>
</AuthProvider>
```

The provider is placed:
- Inside `AuthProvider` (so Firebase auth is initialized)
- Outside `CreditProvider` (doesn't depend on credits)

## Error Handling

If token refresh fails:
1. The error is logged at warn level (not thrown)
2. The app continues using the cached token
3. The next API request will trigger session refresh through the normal `refreshSession()` flow
4. If Supabase session is still valid, the user stays logged in
5. Only a definite 401/403 response logs the user out

## Fallback Behavior

If Firebase is not enabled:
- The hook silently skips (checks `isFirebaseAuthEnabled()`)
- The normal Supabase token refresh handles session renewal

## Testing the Implementation

### Monitor Token Refresh in Browser DevTools

1. Open DevTools Console (F12)
2. Set log level to "Debug" (or filter for `firebase-token-refresh`)
3. Watch for logs like:
   ```
   [firebase-token-refresh] Token expiring soon, refreshing (attempt at 2026-01-15T10:55:00.000Z)
   [firebase-token-refresh] Token refreshed successfully (new expiry: 2026-01-15T11:55:00.000Z)
   ```

### Manual Testing Checklist

- [ ] User logs in with Firebase
- [ ] Wait 10 minutes (or check logs to see refresh attempts)
- [ ] No errors appear in console
- [ ] Token refresh succeeds every 10 minutes
- [ ] After 1 hour, user is still logged in (token was refreshed at 55 min mark)
- [ ] If Firebase fails, app falls back to Supabase session
- [ ] On component unmount, interval is cleared (no memory leak)

### Verify TypeScript Types

```bash
cd frontend
npx tsc --noEmit
```

Should complete without errors related to `token-refresh.ts` or `firebase-token-refresh-provider.tsx`.

## Files

- **Hook**: `frontend/lib/firebase/token-refresh.ts` (60 lines)
  - `getTokenExpiry(token)` - Extract exp claim from JWT
  - `isTokenExpiringSoon(token)` - Check if token expires within threshold
  - `useFirebaseTokenRefresh()` - Main React hook

- **Provider**: `frontend/providers/firebase-token-refresh-provider.tsx` (12 lines)
  - Wraps the hook in a client component
  - Placed in app layout

- **Integration**: `frontend/app/layout.tsx`
  - `FirebaseTokenRefreshProvider` added after `AuthProvider`

## Configuration

To adjust refresh behavior, modify these constants in `token-refresh.ts`:

```typescript
const REFRESH_INTERVAL_MS = 10 * 60 * 1000;    // Check every 10 minutes
const REFRESH_THRESHOLD_MS = 55 * 60 * 1000;   // Refresh if expires within 55 minutes
```

Do NOT change `REFRESH_THRESHOLD_MS` to less than 50 minutes (Firebase tokens are only valid for 60 minutes).
