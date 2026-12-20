import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const mocks = vi.hoisted(() => {
  const refresh = vi.fn();
  return {
    push: vi.fn(),
    replace: vi.fn(),
    refresh,
    signInWithOAuth: vi.fn(),
    exchangeCodeForSession: vi.fn(),
    signOut: vi.fn(),
    setStoredToken: vi.fn(),
    writeCachedSession: vi.fn(),
    apiFetch: vi.fn(),
    isOAuthProviderEnabled: vi.fn(),
    firebaseGoogleSignIn: vi.fn(),
    firebaseConsumeRedirectResult: vi.fn(),
    publicUrl: vi.fn((p: string) => `http://localhost:3000${p}`),
    firebaseMode: false,
    loginAction: vi.fn(),
    authState: { user: null as unknown, isLoading: false, refresh },
  };
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push, replace: mocks.replace }),
  useSearchParams: () => new URLSearchParams("code=oauth-code&next=%2Fprofile"),
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) =>
    <a href={href} {...rest}>{children}</a>,
}));
vi.mock("@/providers/auth-provider", () => ({ useAuth: () => mocks.authState }));
vi.mock("@/features/auth/actions", () => ({ loginAction: mocks.loginAction }));
vi.mock("@/lib/api-client", () => ({ apiFetch: mocks.apiFetch, setStoredToken: mocks.setStoredToken }));
vi.mock("@/lib/auth/session-store", () => ({ writeCachedSession: mocks.writeCachedSession }));
vi.mock("@/lib/supabase/browser", () => ({
  getSupabaseBrowserClient: () => ({ auth: {
    signInWithOAuth: mocks.signInWithOAuth,
    exchangeCodeForSession: mocks.exchangeCodeForSession,
    signOut: mocks.signOut,
  } }),
  isOAuthProviderEnabled: mocks.isOAuthProviderEnabled,
}));
vi.mock("@/lib/site-url", () => ({ publicUrl: mocks.publicUrl }));
vi.mock("@/lib/firebase/client-auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/firebase/client-auth")>();
  return {
    ...actual,
    isFirebaseAuthEnabled: () => mocks.firebaseMode,
    firebaseGoogleSignIn: mocks.firebaseGoogleSignIn,
    firebaseConsumeRedirectResult: mocks.firebaseConsumeRedirectResult,
    firebaseCurrentUserToken: vi.fn(async () => "firebase-id-token"),
  };
});

import { LoginForm } from "@/features/auth/components/login-form";
import { SocialAuthButtons } from "@/features/auth/components/social-auth-buttons";
import AuthCallbackPage from "@/app/auth/callback/page";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.authState.user = null;
  mocks.authState.isLoading = false;
  mocks.firebaseMode = false;
  vi.unstubAllEnvs();
  sessionStorage.clear();
  localStorage.clear();
  mocks.isOAuthProviderEnabled.mockResolvedValue(true);
  mocks.apiFetch.mockResolvedValue({ csrfToken: "a".repeat(64) });
  mocks.signInWithOAuth.mockResolvedValue({ data: {}, error: null });
  mocks.exchangeCodeForSession.mockResolvedValue({
    data: { session: { access_token: "supabase-access", refresh_token: "supabase-refresh" } },
    error: null,
  });
  mocks.signOut.mockResolvedValue({ error: null });
});

describe("Social login", () => {
  it("successful password login routes to the user's tier dashboard", async () => {
    mocks.loginAction.mockResolvedValue({
      ok: true,
      user: { id: "user-1", email: "student@example.com" },
    });
    render(<LoginForm />);
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "student@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "correct horse battery staple" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/home/member"));
    expect(mocks.refresh).toHaveBeenCalledOnce();
  });

  it("renders Google sign-in alongside the password form", () => {
    render(<LoginForm />);
    expect(screen.queryByRole("button", { name: /continue with facebook/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /continue with google/i })).toBeInTheDocument();
    expect(screen.getByLabelText("Email Address")).toBeInTheDocument();
  });

  it("keeps Google sign-in available while the session probe is still loading", () => {
    // Regression: LoginForm used to render only "Checking your session" while
    // isLoading was true. A cold /api/auth/me hid "Continue with Google"
    // indefinitely even though Supabase OAuth was healthy.
    mocks.authState.isLoading = true;
    render(<LoginForm />);
    expect(screen.getByRole("button", { name: /continue with google/i })).toBeInTheDocument();
    expect(screen.getByLabelText("Email Address")).toBeInTheDocument();
    expect(screen.queryByText(/Checking your session/i)).not.toBeInTheDocument();
  });

  it("starts Firebase Google OAuth without checking Supabase provider settings", async () => {
    mocks.firebaseMode = true;
    render(<LoginForm />);
    fireEvent.click(screen.getByRole("button", { name: /continue with google/i }));

    await waitFor(() => expect(mocks.apiFetch).toHaveBeenCalledWith(
      "/api/auth/oauth/csrf",
      expect.objectContaining({ method: "POST" }),
    ));
    expect(mocks.isOAuthProviderEnabled).not.toHaveBeenCalled();
    expect(mocks.signInWithOAuth).not.toHaveBeenCalled();
  });

  it("does not forward a requested destination (next path is ignored)", async () => {
    // A supplied next path is ignored; the user always lands on their tier dashboard.
    render(<LoginForm />);
    fireEvent.click(screen.getByRole("button", { name: /continue with google/i }));

    await waitFor(() => expect(mocks.publicUrl).toHaveBeenCalledWith("/auth/callback?firebase_start=1"));
    expect(mocks.apiFetch).toHaveBeenCalledWith(
      "/api/auth/oauth/csrf",
      expect.objectContaining({ method: "POST" }),
    );
    // Firebase-only: the handoff is a FIXED callback URL with no next/destination
    // param, so a requested path cannot bypass direct tier-home routing.
    expect(mocks.signInWithOAuth).not.toHaveBeenCalled();
  });

  it("completes Firebase Google popup login directly and navigates to the dashboard", async () => {
    mocks.firebaseMode = true;
    mocks.firebaseGoogleSignIn.mockResolvedValueOnce("firebase-popup-id-token");
    mocks.apiFetch
      .mockResolvedValueOnce({ csrfToken: "b".repeat(64) }) // /api/auth/oauth/csrf
      .mockResolvedValueOnce({ user: { id: "user-popup", email: "popup@example.com" }, accessToken: "popup-access" }); // /api/auth/oauth/session

    render(<LoginForm />);
    fireEvent.click(screen.getByRole("button", { name: /continue with google/i }));

    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/home/member"));
    expect(mocks.firebaseGoogleSignIn).toHaveBeenCalledWith("popup");
    expect(mocks.apiFetch).toHaveBeenCalledWith("/api/auth/oauth/session", {
      method: "POST",
      headers: { "X-CSRF-Token": "b".repeat(64) },
      body: JSON.stringify({ accessToken: "firebase-popup-id-token", state: "b".repeat(64) }),
    });
    expect(mocks.setStoredToken).toHaveBeenCalledWith("popup-access");
    expect(mocks.refresh).toHaveBeenCalledOnce();
  });

  it("invokes firebaseGoogleSignIn('popup') synchronously before CSRF fetch resolves so popups are not blocked", async () => {
    mocks.firebaseMode = true;
    let resolveCsrf!: (v: { csrfToken: string }) => void;
    const slowCsrf = new Promise<{ csrfToken: string }>((resolve) => {
      resolveCsrf = resolve;
    });
    mocks.apiFetch
      .mockReturnValueOnce(slowCsrf)
      .mockResolvedValueOnce({ user: { id: "user-popup", email: "popup@example.com" }, accessToken: "popup-access" });
    mocks.firebaseGoogleSignIn.mockResolvedValueOnce("firebase-popup-id-token");

    render(<LoginForm />);
    fireEvent.click(screen.getByRole("button", { name: /continue with google/i }));

    // Popup MUST be triggered before the slow CSRF network request resolves
    expect(mocks.firebaseGoogleSignIn).toHaveBeenCalledWith("popup");

    resolveCsrf({ csrfToken: "d".repeat(64) });
    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/home/member"));
  });

  it("recovers a fresh CSRF token on callback when sessionStorage was cleared across domains", async () => {
    mocks.firebaseMode = true;
    sessionStorage.removeItem("neb_oauth_csrf");
    mocks.firebaseConsumeRedirectResult.mockResolvedValueOnce("firebase-id-token");
    mocks.apiFetch
      .mockResolvedValueOnce({ csrfToken: "e".repeat(64) })
      .mockResolvedValueOnce({ user: { id: "user-1", email: "student@example.com" }, accessToken: "app-access" });

    render(<AuthCallbackPage />);

    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/home/member"));
    expect(mocks.apiFetch).toHaveBeenCalledWith("/api/auth/oauth/session", {
      method: "POST",
      headers: { "X-CSRF-Token": "e".repeat(64) },
      body: JSON.stringify({ accessToken: "firebase-id-token", state: "e".repeat(64) }),
    });
  });

  it("exchanges the Firebase token and routes to the resolved tier dashboard", async () => {
    // Firebase-only callback (Supabase auth removed 2026-01): the page consumes
    // the Firebase redirect credential and hands the ID token to the app backend.
    mocks.firebaseMode = true;
    const state = "f".repeat(64);
    sessionStorage.setItem("neb_oauth_csrf", state);
    mocks.firebaseConsumeRedirectResult.mockResolvedValueOnce("firebase-id-token");
    // The callback ignores the legacy next path and chooses by the returned user tier.
    mocks.apiFetch.mockResolvedValueOnce({ user: { id: "user-1", email: "student@example.com" }, accessToken: "app-access" });

    render(<AuthCallbackPage />);

    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/home/member"));
    expect(mocks.apiFetch).toHaveBeenCalledWith("/api/auth/oauth/session", {
      method: "POST",
      headers: { "X-CSRF-Token": state },
      body: JSON.stringify({ accessToken: "firebase-id-token", state }),
    });
    expect(mocks.setStoredToken).toHaveBeenCalledWith("app-access");
    expect(mocks.writeCachedSession).toHaveBeenCalledWith(
      { id: "user-1", email: "student@example.com" },
      "app-access",
    );
    expect(sessionStorage.getItem("neb_oauth_csrf")).toBeNull();
    expect(mocks.refresh).toHaveBeenCalledOnce();
  });

  it("treats a callback response without an application session as an error", async () => {
    mocks.firebaseMode = true;
    const state = "c".repeat(64);
    sessionStorage.setItem("neb_oauth_csrf", state);
    mocks.firebaseConsumeRedirectResult.mockResolvedValueOnce("firebase-id-token");
    mocks.apiFetch.mockResolvedValueOnce({ user: { id: "user-1", email: "student@example.com" } });

    render(<AuthCallbackPage />);

    expect(await screen.findByText("Temporarily unavailable. Please try again.")).toBeInTheDocument();
    expect(mocks.replace).not.toHaveBeenCalled();
    expect(mocks.setStoredToken).not.toHaveBeenCalled();
    expect(localStorage.getItem("neb_signup_status_token")).toBeNull();
    expect(document.cookie).not.toContain("neb_signup_session=");
  });

  it("never routes a legacy PENDING_APPROVAL callback error to a deleted page", async () => {
    mocks.firebaseMode = true;
    const state = "d".repeat(64);
    sessionStorage.setItem("neb_oauth_csrf", state);
    mocks.firebaseConsumeRedirectResult.mockResolvedValueOnce("firebase-id-token");
    mocks.apiFetch.mockRejectedValueOnce(Object.assign(new Error("Account pending approval"), {
      code: "PENDING_APPROVAL",
    }));

    render(<AuthCallbackPage />);

    expect(await screen.findByText("Please try again.")).toBeInTheDocument();
    expect(mocks.replace).not.toHaveBeenCalled();
    expect(localStorage.getItem("neb_signup_status_token")).toBeNull();
    expect(document.cookie).not.toContain("neb_signup_session=");
  });

  it("rejects a password login result without a user instead of routing to status", async () => {
    mocks.loginAction.mockResolvedValue({ ok: true, code: "PENDING_APPROVAL" });
    render(<LoginForm />);
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "new.student@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "correct horse battery staple" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByText("Invalid email or password. Please try again.")).toBeInTheDocument();
    expect(mocks.push).not.toHaveBeenCalled();
    expect(mocks.refresh).not.toHaveBeenCalled();
    expect(localStorage.getItem("neb_signup_status_token")).toBeNull();
    expect(document.cookie).not.toContain("neb_signup_session=");
  });

  it("creates an account with Google popup and opens the tier home directly", async () => {
    mocks.firebaseMode = true;
    mocks.firebaseGoogleSignIn.mockResolvedValueOnce("firebase-id-token");
    mocks.apiFetch
      .mockResolvedValueOnce({ csrfToken: "b".repeat(64) })
      .mockResolvedValueOnce({
        user: { id: "user-signup", email: "signup@example.com" },
        accessToken: "signup-access",
      });

    render(<SocialAuthButtons mode="signup" />);
    fireEvent.click(screen.getByRole("button", { name: /sign up with google/i }));

    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/home/member"));
    expect(mocks.setStoredToken).toHaveBeenCalledWith("signup-access");
    expect(mocks.refresh).toHaveBeenCalledOnce();
    expect(localStorage.getItem("neb_signup_status_token")).toBeNull();
    expect(document.cookie).not.toContain("neb_signup_session=");
  });

  it("shows a normal OAuth error when Google signup returns a legacy status code", async () => {
    const onError = vi.fn();
    mocks.firebaseMode = true;
    mocks.firebaseGoogleSignIn.mockResolvedValueOnce("firebase-id-token");
    mocks.apiFetch
      .mockResolvedValueOnce({ csrfToken: "b".repeat(64) })
      .mockResolvedValueOnce({ code: "PENDING_APPROVAL" });

    render(<SocialAuthButtons mode="signup" onError={onError} />);
    fireEvent.click(screen.getByRole("button", { name: /sign up with google/i }));

    await waitFor(() => expect(onError).toHaveBeenCalledWith(
      "Temporarily unavailable. Please try again.",
      expect.any(String),
    ));
    expect(mocks.replace).not.toHaveBeenCalled();
    expect(localStorage.getItem("neb_signup_access_outcome")).toBeNull();
    expect(document.cookie).not.toContain("neb_signup_session=");
  });

  it("forwards referralCode on Google signup popup exchange", async () => {
    mocks.firebaseMode = true;
    mocks.firebaseGoogleSignIn.mockResolvedValueOnce("firebase-ref-id-token");
    mocks.apiFetch
      .mockResolvedValueOnce({ csrfToken: "1".repeat(64) })
      .mockResolvedValueOnce({
        user: { id: "user-ref", email: "ref@example.com" },
        accessToken: "ref-access",
      });

    render(<SocialAuthButtons mode="signup" referralCode="RN7K9MP2QL4VB8NZ3X" />);
    fireEvent.click(screen.getByRole("button", { name: /sign up with google/i }));

    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/home/member"));
    expect(mocks.apiFetch).toHaveBeenCalledWith("/api/auth/oauth/session", {
      method: "POST",
      headers: { "X-CSRF-Token": "1".repeat(64) },
      body: JSON.stringify({
        accessToken: "firebase-ref-id-token",
        state: "1".repeat(64),
        referralCode: "RN7K9MP2QL4VB8NZ3X",
      }),
    });
  });

  it("forwards neb_oauth_referral from sessionStorage on callback and clears it", async () => {
    mocks.firebaseMode = true;
    const state = "2".repeat(64);
    sessionStorage.setItem("neb_oauth_csrf", state);
    sessionStorage.setItem("neb_oauth_referral", "RN7K9MP2QL4VB8NZ3X");
    mocks.firebaseConsumeRedirectResult.mockResolvedValueOnce("firebase-cb-id-token");
    mocks.apiFetch.mockResolvedValueOnce({
      user: { id: "user-cb", email: "cb@example.com" },
      accessToken: "cb-access",
    });

    render(<AuthCallbackPage />);

    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/home/member"));
    expect(mocks.apiFetch).toHaveBeenCalledWith("/api/auth/oauth/session", {
      method: "POST",
      headers: { "X-CSRF-Token": state },
      body: JSON.stringify({
        accessToken: "firebase-cb-id-token",
        state,
        referralCode: "RN7K9MP2QL4VB8NZ3X",
      }),
    });
    expect(sessionStorage.getItem("neb_oauth_referral")).toBeNull();
  });
});
