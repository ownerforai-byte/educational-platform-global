import express, { Express } from "express";
import cookieParser from "cookie-parser";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
  vi,
  type Mock,
} from "vitest";
import { vi as vitestVi } from "vitest";

// Mock Firebase Admin SDK and auth-mode FIRST, before any other imports
const mockVerifyIdToken = vi.fn();
const mockFirebaseAuthObj = {
  verifyIdToken: mockVerifyIdToken,
  revokeRefreshTokens: vi.fn(),
  createUser: vi.fn(),
  deleteUser: vi.fn(),
  updateUser: vi.fn(),
  getUserByEmail: vi.fn(),
  generatePasswordResetLink: vi.fn(),
};

vi.mock("../../src/storage/firebase-admin.ts", () => ({
  getFirebaseAuth: vi.fn(() => mockFirebaseAuthObj),
  ensureFirebaseAdmin: vi.fn(() => ({ name: "default" })),
  getFirestore: vi.fn(),
  getStorageBucket: vi.fn(),
  getAdminNamespace: vi.fn(),
  isFirebaseAdminConfigured: vi.fn(() => true),
  firebaseAdminHealth: vi.fn(),
}));

// Mock auth mode to prefer Firebase when testing Firebase path
const mockUseFirebaseAuth = vi.fn(() => true);
vi.mock("../../src/auth/auth-mode.ts", () => ({
  useFirebaseAuth: mockUseFirebaseAuth,
}));

// Mock Supabase
vi.mock("../../src/db/supabase", () => {
  const admin = {
    auth: {
      getUser: vi.fn(),
      signOut: vi.fn(),
    },
    from: vi.fn(),
  };
  return {
    supabaseAdmin: admin,
    createAuthClient: () => admin,
  };
});

import { createApp } from "../../src/app";
import { supabaseAdmin } from "../../src/db/supabase";
import { resetRateLimits } from "../../src/middleware/rateLimit";
import { requireAuth } from "../../src/middleware/auth";

const mockSupabaseGetUser = (supabaseAdmin.auth.getUser as Mock);
const mockSupabaseFrom = (supabaseAdmin.from as Mock);

// Test tokens
const VALID_FIREBASE_TOKEN = "valid-firebase-id-token-123";
const INVALID_FIREBASE_TOKEN = "invalid-firebase-id-token";
const EXPIRED_FIREBASE_TOKEN = "expired-firebase-id-token";
const REVOKED_FIREBASE_TOKEN = "revoked-firebase-id-token";
const VALID_SUPABASE_TOKEN = "valid-supabase-jwt-token";

function makeQueryChain(result: { data: unknown; error: unknown }) {
  const chain: Record<string, unknown> = {};
  for (const method of [
    "select",
    "eq",
    "neq",
    "in",
    "like",
    "order",
    "single",
    "maybeSingle",
    "limit",
    "upsert",
    "update",
    "insert",
    "delete",
  ]) {
    chain[method] = vi.fn(() => chain);
  }
  chain.then = (
    onFulfilled?: (value: { data: unknown; error: unknown }) => unknown,
    onRejected?: (reason: unknown) => unknown,
  ) =>
    Promise.resolve({ data: result.data, error: result.error }).then(onFulfilled, onRejected);
  return chain;
}

function mockResolverReads(
  profileData: unknown,
  profileError: unknown = null,
  planData: unknown = { plan: "member", premium_status: false },
) {
  const chains = [
    makeQueryChain({ data: profileData, error: profileError }),
    makeQueryChain({ data: { full_name: null }, error: null }),
    makeQueryChain({ data: planData, error: null }),
  ];
  mockSupabaseFrom.mockReset();
  mockSupabaseFrom.mockImplementation(() => makeQueryChain({ data: [], error: null }));
  for (const chain of chains) mockSupabaseFrom.mockImplementationOnce(() => chain);
  return chains;
}

let server: ReturnType<Express["listen"]>;
let baseUrl: string;

function listen(app: express.Express): Promise<{ url: string; server: ReturnType<Express["listen"]> }> {
  return new Promise((resolve) => {
    const srv = app.listen(0, () => {
      const address = srv.address();
      const port = address && typeof address === "object" ? address.port : 0;
      resolve({ url: `http://127.0.0.1:${port}`, server: srv });
    });
  });
}

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());

  // Test endpoint that requires auth
  app.get("/api/test-auth", requireAuth, (req, res) => {
    const user = (req as any).user;
    res.status(200).json({
      uid: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });
  });

  const main = await listen(app);
  server = main.server;
  baseUrl = main.url;
}

beforeAll(async () => {
  await startServer();
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

beforeEach(() => {
  mockVerifyIdToken.mockClear();
  mockSupabaseGetUser.mockClear();
  mockSupabaseFrom.mockClear();
  mockSupabaseFrom.mockImplementation(() => makeQueryChain({ data: [], error: null }));
  mockUseFirebaseAuth.mockReturnValue(true);
  resetRateLimits();
});

afterEach(() => {
  mockVerifyIdToken.mockClear();
  mockSupabaseGetUser.mockClear();
  mockSupabaseFrom.mockClear();
});

function setCookiesOf(res: Response): string[] {
  const anyHeaders = res.headers as Headers & { getSetCookie?: () => string[] };
  if (typeof anyHeaders.getSetCookie === "function") {
    return anyHeaders.getSetCookie();
  }
  const single = res.headers.get("set-cookie");
  return single ? [single] : [];
}

describe("Firebase ID Token Validation", () => {
  describe("Valid Firebase ID token", () => {
    test("should extract uid and proceed with request", async () => {
      mockVerifyIdToken.mockResolvedValue({
        uid: "firebase-uid-123",
        email: "user@example.com",
        email_verified: true,
        name: "Test User",
        firebase: { sign_in_provider: "google.com" },
      });

      mockResolverReads({ role: "member", access_status: "ACTIVE" });

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VALID_FIREBASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.uid).toBe("firebase-uid-123");
      expect(body.email).toBe("user@example.com");
      expect(mockVerifyIdToken).toHaveBeenCalledWith(VALID_FIREBASE_TOKEN, true);
    });

    test("should set Cache-Control header to prevent caching", async () => {
      mockVerifyIdToken.mockResolvedValue({
        uid: "firebase-uid-123",
        email: "user@example.com",
        email_verified: true,
        name: "Test User",
        firebase: { sign_in_provider: "google.com" },
      });

      mockResolverReads({ role: "member", access_status: "ACTIVE" });

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VALID_FIREBASE_TOKEN}`,
        },
      });

      expect(res.headers.get("cache-control")).toBe("private, no-store");
    });
  });

  describe("Invalid Firebase token", () => {
    test("should return 401 Unauthorized", async () => {
      mockVerifyIdToken.mockRejectedValue(new Error("Invalid token"));

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${INVALID_FIREBASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(401);
      const body = await res.json();
      expect(body.error).toBe("Unauthorized");
    });
  });

  describe("Expired Firebase token", () => {
    test("should return 401 Unauthorized", async () => {
      mockVerifyIdToken.mockRejectedValue(new Error("Token expired"));

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${EXPIRED_FIREBASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(401);
      const body = await res.json();
      expect(body.error).toBe("Unauthorized");
    });
  });

  describe("Revoked Firebase token", () => {
    test("should return 401 Unauthorized when checkRevoked is enabled", async () => {
      mockVerifyIdToken.mockRejectedValue(new Error("Token revoked"));

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${REVOKED_FIREBASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(401);
      const body = await res.json();
      expect(body.error).toBe("Unauthorized");
      // Verify checkRevoked was passed
      expect(mockVerifyIdToken).toHaveBeenCalledWith(REVOKED_FIREBASE_TOKEN, true);
    });
  });

  describe("Missing Authorization header", () => {
    test("should return 401 Unauthorized when no Authorization header", async () => {
      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {},
      });

      expect(res.status).toBe(401);
      const body = await res.json();
      expect(body.error).toBe("Unauthorized");
    });

    test("should return 401 Unauthorized when no token in cookie", async () => {
      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Cookie: "",
        },
      });

      expect(res.status).toBe(401);
      const body = await res.json();
      expect(body.error).toBe("Unauthorized");
    });
  });

  describe("Malformed Authorization header", () => {
    test("should return 401 Unauthorized with Bearer only", async () => {
      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: "Bearer ",
        },
      });

      expect(res.status).toBe(401);
      const body = await res.json();
      expect(body.error).toBe("Unauthorized");
    });

    test("should return 401 Unauthorized with non-Bearer format", async () => {
      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: "Basic dXNlcjpwYXNzd29yZA==",
        },
      });

      expect(res.status).toBe(401);
      const body = await res.json();
      expect(body.error).toBe("Unauthorized");
    });

    test("should return 401 Unauthorized with malformed header", async () => {
      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: "InvalidFormat",
        },
      });

      expect(res.status).toBe(401);
      const body = await res.json();
      expect(body.error).toBe("Unauthorized");
    });
  });

  describe("Firebase token with missing identity", () => {
    test("should return 401 when Firebase token has no email or phone", async () => {
      mockVerifyIdToken.mockResolvedValue({
        uid: "firebase-uid-123",
        email: undefined,
        phone_number: undefined,
        email_verified: false,
        name: "Test User",
        firebase: { sign_in_provider: "anonymous" },
      });

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VALID_FIREBASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(401);
      const body = await res.json();
      expect(body.error).toBe("Unauthorized");
    });
  });

  describe("Firebase token with unverified email", () => {
    test("should return 401 when email is present but not verified", async () => {
      mockVerifyIdToken.mockResolvedValue({
        uid: "firebase-uid-123",
        email: "unverified@example.com",
        email_verified: false,
        name: "Test User",
        firebase: { sign_in_provider: "password" },
      });

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VALID_FIREBASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(401);
      const body = await res.json();
      expect(body.error).toBe("Unauthorized");
    });
  });

  describe("Firebase token with phone number (no email)", () => {
    test("should accept Firebase token with verified phone when email is null", async () => {
      mockVerifyIdToken.mockResolvedValue({
        uid: "firebase-uid-phone",
        email: undefined,
        phone_number: "+1234567890",
        email_verified: false,
        name: "Phone User",
        firebase: { sign_in_provider: "phone" },
      });

      mockResolverReads({ role: "member", access_status: "ACTIVE" });

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VALID_FIREBASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.uid).toBe("firebase-uid-phone");
      // Phone number is converted to synthetic email
      expect(body.email).toContain("phone+");
    });
  });

  describe("Fallback to Supabase JWT", () => {
    test("should fall back to Supabase when Firebase verification fails", async () => {
      mockUseFirebaseAuth.mockReturnValue(false);
      
      mockVerifyIdToken.mockRejectedValue(new Error("Invalid token"));

      mockSupabaseGetUser.mockResolvedValue({
        data: {
          user: {
            id: "supabase-user-123",
            email: "supabase@example.com",
            email_confirmed_at: "2026-01-01T00:00:00Z",
            user_metadata: { full_name: "Supabase User" },
            app_metadata: { provider: "email" },
          },
        },
        error: null,
      });

      mockResolverReads({ role: "member", access_status: "ACTIVE" });

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VALID_SUPABASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.uid).toBe("supabase-user-123");
      expect(body.email).toBe("supabase@example.com");
    });
  });

  describe("Request.user.uid is set correctly", () => {
    test("should set user.uid for Firebase token", async () => {
      const testUid = "test-firebase-uid-456";
      mockVerifyIdToken.mockResolvedValue({
        uid: testUid,
        email: "test@example.com",
        email_verified: true,
        name: "Test User",
        firebase: { sign_in_provider: "google.com" },
      });

      mockResolverReads({ role: "pro", access_status: "ACTIVE" });

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VALID_FIREBASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.uid).toBe(testUid);
    });

    test("should set user.email for Firebase token", async () => {
      const testEmail = "verified@example.com";
      mockVerifyIdToken.mockResolvedValue({
        uid: "firebase-uid-789",
        email: testEmail,
        email_verified: true,
        name: "Test User",
        firebase: { sign_in_provider: "google.com" },
      });

      mockResolverReads({ role: "member", access_status: "ACTIVE" });

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VALID_FIREBASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.email).toBe(testEmail);
    });

    test("should set user.fullName for Firebase token with display name", async () => {
      const testName = "Firebase Display Name";
      mockVerifyIdToken.mockResolvedValue({
        uid: "firebase-uid-101",
        email: "user@example.com",
        email_verified: true,
        name: testName,
        firebase: { sign_in_provider: "google.com" },
      });

      mockResolverReads({ role: "member", access_status: "ACTIVE" });

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VALID_FIREBASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.fullName).toBe(testName);
    });

    test("should set user.role from profile database", async () => {
      mockVerifyIdToken.mockResolvedValue({
        uid: "firebase-uid-202",
        email: "user@example.com",
        email_verified: true,
        name: "Test User",
        firebase: { sign_in_provider: "google.com" },
      });

      mockResolverReads({ role: "pro", access_status: "ACTIVE" });

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VALID_FIREBASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.role).toBe("pro");
    });
  });

  describe("Token from cookie fallback", () => {
    test("should extract token from sb-access-token cookie when Authorization header is missing", async () => {
      mockVerifyIdToken.mockResolvedValue({
        uid: "firebase-uid-cookie",
        email: "user@example.com",
        email_verified: true,
        name: "Test User",
        firebase: { sign_in_provider: "google.com" },
      });

      mockResolverReads({ role: "member", access_status: "ACTIVE" });

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Cookie: `sb-access-token=${VALID_FIREBASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.uid).toBe("firebase-uid-cookie");
      expect(mockVerifyIdToken).toHaveBeenCalledWith(VALID_FIREBASE_TOKEN, true);
    });

    test("should prefer Authorization header over cookie", async () => {
      mockVerifyIdToken.mockResolvedValue({
        uid: "firebase-uid-header",
        email: "user@example.com",
        email_verified: true,
        name: "Test User",
        firebase: { sign_in_provider: "google.com" },
      });

      mockResolverReads({ role: "member", access_status: "ACTIVE" });

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VALID_FIREBASE_TOKEN}`,
          Cookie: `sb-access-token=different-token`,
        },
      });

      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.uid).toBe("firebase-uid-header");
      // Verify that the header token was used, not the cookie token
      expect(mockVerifyIdToken).toHaveBeenCalledWith(VALID_FIREBASE_TOKEN, true);
    });
  });

  describe("Unapproved accounts", () => {
    test("should return 401 for REJECTED access_status", async () => {
      mockVerifyIdToken.mockResolvedValue({
        uid: "firebase-uid-rejected",
        email: "rejected@example.com",
        email_verified: true,
        name: "Rejected User",
        firebase: { sign_in_provider: "google.com" },
      });

      mockResolverReads({ role: "member", access_status: "REJECTED" });

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VALID_FIREBASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(401);
      const body = await res.json();
      expect(body.error).toBe("Unauthorized");
    });

    test("should allow PENDING access_status (legacy approval gate)", async () => {
      mockVerifyIdToken.mockResolvedValue({
        uid: "firebase-uid-pending",
        email: "pending@example.com",
        email_verified: true,
        name: "Pending User",
        firebase: { sign_in_provider: "google.com" },
      });

      mockResolverReads({ role: "member", access_status: "PENDING" });

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${VALID_FIREBASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.uid).toBe("firebase-uid-pending");
    });
  });

  describe("Error handling", () => {
    test("should return proper error response without exposing internals", async () => {
      mockVerifyIdToken.mockRejectedValue(
        new Error("Invalid token"),
      );
      // When both Firebase and Supabase fail, should return 401
      mockSupabaseGetUser.mockResolvedValue({
        data: null,
        error: { message: "Invalid token" },
      });

      const res = await fetch(`${baseUrl}/api/test-auth`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${INVALID_FIREBASE_TOKEN}`,
        },
      });

      expect(res.status).toBe(401);
      const body = await res.json();
      expect(body.error).toBe("Unauthorized");
    });
  });
});
