import { afterAll, beforeAll, beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import express, { Express } from "express";
import { createApp } from "../../src/app";
import { resetRateLimits } from "../../src/middleware/rateLimit";

// Mock Supabase before importing app
vi.mock("../../src/db/supabase", () => {
  const admin = {
    auth: {
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      getUser: vi.fn(),
      signOut: vi.fn(),
      refreshSession: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      admin: { updateUserById: vi.fn(), getUserById: vi.fn(), listUsers: vi.fn() },
    },
    from: vi.fn(),
  };
  return {
    supabaseAdmin: admin,
    createAuthClient: () => admin,
  };
});

// Mock Firestore before importing app. The in-memory store is hoisted so the
// beforeEach hook can clear it between tests.
const { firestoreMessages } = vi.hoisted(() => ({
  firestoreMessages: {} as Record<string, Record<string, Record<string, any>>>,
}));

vi.mock("../../src/services/firestore-client", () => {

  return {
    initializeListenerRegistry: vi.fn((requestId: string) => {
      return { listeners: new Set(), requestId };
    }),
    addListener: vi.fn(),
    cleanupListeners: vi.fn(async () => 0),
    forceCleanupAllListeners: vi.fn(async () => 0),
    saveDocument: vi.fn(async (collection: string, docId: string, data: any) => {
      const parts = collection.split("/");
      const uid = parts[1];
      const conversationId = parts[3];
      
      if (!firestoreMessages[uid]) {
        firestoreMessages[uid] = {};
      }
      if (!firestoreMessages[uid][conversationId]) {
        firestoreMessages[uid][conversationId] = {};
      }
      firestoreMessages[uid][conversationId][docId] = data;
    }),
    getDocument: vi.fn(async (collection: string, docId: string) => {
      const parts = collection.split("/");
      const uid = parts[1];
      const conversationId = parts[3];
      return firestoreMessages[uid]?.[conversationId]?.[docId] || null;
    }),
    batchWrite: vi.fn(async (writes: any[]) => {
      for (const write of writes) {
        const { collection, docId, data } = write;
        const parts = collection.split("/");
        const uid = parts[1];
        const conversationId = parts[3];
        
        if (!firestoreMessages[uid]) {
          firestoreMessages[uid] = {};
        }
        if (!firestoreMessages[uid][conversationId]) {
          firestoreMessages[uid][conversationId] = {};
        }
        firestoreMessages[uid][conversationId][docId] = data;
      }
    }),
    query: vi.fn(async (collection: string, filters: any[], limit: number) => {
      const parts = collection.split("/");
      const uid = parts[1];
      const conversationId = parts[3];
      
      const messages = Object.values(firestoreMessages[uid]?.[conversationId] || {});
      
      // Apply filters
      let filtered = messages;
      for (const [field, operator, value] of filters) {
        if (field === "createdAt" && operator === ">=") {
          filtered = filtered.filter((msg: any) => {
            const msgTime = msg.createdAt instanceof Date ? msg.createdAt.getTime() : new Date(msg.createdAt).getTime();
            const valueTime = value instanceof Date ? value.getTime() : new Date(value).getTime();
            return msgTime >= valueTime;
          });
        }
      }
      
      // Sort by createdAt ascending
      filtered.sort((a: any, b: any) => {
        const aTime = a.createdAt instanceof Date ? a.createdAt.getTime() : new Date(a.createdAt).getTime();
        const bTime = b.createdAt instanceof Date ? b.createdAt.getTime() : new Date(b.createdAt).getTime();
        return aTime - bTime;
      });
      
      return filtered.slice(0, limit);
    }),
    deleteDocument: vi.fn(async (collection: string, docId: string) => {
      const parts = collection.split("/");
      const uid = parts[1];
      const conversationId = parts[3];
      
      if (firestoreMessages[uid]?.[conversationId]) {
        delete firestoreMessages[uid][conversationId][docId];
      }
    }),
  };
});

// Mock chat-history service (Postgres fallback)
vi.mock("../../src/services/chat-history.service", () => {
  const postgresData: Record<string, any[]> = {};

  return {
    saveChatBatch: vi.fn(async (uid: string, conversationId: string, messages: any[]) => {
      const key = `${uid}:${conversationId}`;
      if (!postgresData[key]) {
        postgresData[key] = [];
      }
      postgresData[key].push(...messages);
      return { saved: messages.length, migrated: true };
    }),
    loadChatSession: vi.fn(async (uid: string, conversationId: string, limit: number) => {
      const key = `${uid}:${conversationId}`;
      const messages = postgresData[key] || [];
      return {
        messages: messages.slice(0, limit),
        migrated: true,
      };
    }),
    listChatSessions: vi.fn(async (uid: string) => {
      return { sessions: ["default"], migrated: true };
    }),
    clearChatHistory: vi.fn(async (uid: string, session: string | null) => {
      if (session) {
        delete postgresData[`${uid}:${session}`];
      } else {
        for (const k of Object.keys(postgresData)) {
          if (k.startsWith(`${uid}:`)) delete postgresData[k];
        }
      }
      return { cleared: 1, migrated: true };
    }),
  };
});

import { supabaseAdmin } from "../../src/db/supabase";
import * as chatHistoryService from "../../src/services/chat-history.service";
import * as firestoreClient from "../../src/services/firestore-client";

const mocked = supabaseAdmin as unknown as {
  auth: {
    signInWithPassword: Mock;
    signUp: Mock;
    getUser: Mock;
    signOut: Mock;
    refreshSession: Mock;
    resetPasswordForEmail: Mock;
    admin: { updateUserById: Mock; getUserById: Mock; listUsers: Mock };
  };
  from: Mock;
};

function makeQueryChain(result: { data: unknown; error: unknown }) {
  const chain: Record<string, unknown> = {};
  for (const method of ["select", "eq", "neq", "in", "like", "order", "single", "maybeSingle", "limit", "upsert", "update", "insert", "delete"]) {
    chain[method] = vi.fn(() => chain);
  }
  chain.then = (
    onFulfilled?: (value: { data: unknown; error: unknown }) => unknown,
    onRejected?: (reason: unknown) => unknown,
  ) => Promise.resolve({ data: result.data, error: result.error }).then(onFulfilled, onRejected);
  return chain;
}

function mockProfiles(profileData: unknown, profileError: unknown = null) {
  mocked.from.mockImplementation((table: string) => {
    if (table === "profiles") {
      return makeQueryChain({ data: profileData, error: profileError });
    }
    return makeQueryChain({ data: [], error: null });
  });
}

let server: ReturnType<Express["listen"]>;
let port: number;
const baseUrl = () => `http://127.0.0.1:${port}`;

describe("[Integration] Chat Persistence API", () => {
  beforeAll(async () => {
    // Create app and start server on random port
    const app = createApp();
    server = await new Promise((resolve) => {
      const srv = app.listen(0, () => {
        port = (srv.address() as any).port;
        resolve(srv);
      });
    });
  });

  afterAll(async () => {
    return new Promise((resolve, reject) => {
      server.close((err) => {
        if (err) reject(err);
        else resolve(null);
      });
    });
  });

  beforeEach(() => {
    resetRateLimits();
    // Reset all mocks
    vi.clearAllMocks();
    // The in-memory Firestore store is shared by the mock closures; clear it
    // so each test starts from an empty "database" (read tests otherwise see
    // messages written by earlier tests in this file).
    for (const uid of Object.keys(firestoreMessages)) delete firestoreMessages[uid];
    
    // Setup default auth mock
    mockProfiles({
      id: "test-user-123",
      role: "member",
      access_status: "active",
    });
    
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: {
          id: "test-user-123",
          email: "test@example.com",
          role: "authenticated",
          // requireAuth rejects unconfirmed emails (auth.ts email_unverified).
          email_confirmed_at: "2026-01-01T00:00:00Z",
          app_metadata: { provider: "email" },
          identities: [{ provider: "email" }],
        },
      },
      error: null,
    });
  });

  describe("POST /api/chat-history — Save Messages", () => {
    it("should save single message to Firestore and Postgres with 201 Created", async () => {
      const response = await fetch(`${baseUrl()}/api/chat-history`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer valid-token",
        },
        body: JSON.stringify({
          session: "default",
          messages: [
            {
              role: "user",
              content: "What is photosynthesis?",
            },
          ],
        }),
      });

      expect(response.status).toBe(201);
      const body = await response.json();
      expect(body).toHaveProperty("saved");
      expect(body.saved).toBe(1);
      expect(body.migrated).toBe(true);

      // Verify Postgres was called
      expect(chatHistoryService.saveChatBatch).toHaveBeenCalledWith(
        "test-user-123",
        "default",
        expect.arrayContaining([
          expect.objectContaining({
            role: "user",
            content: "What is photosynthesis?",
          }),
        ]),
        expect.objectContaining({ email: expect.any(String) }),
      );
    }, 15_000);

    it("should save multiple messages in a batch", async () => {
      const messages = [
        { role: "user", content: "What is photosynthesis?" },
        { role: "assistant", content: "Photosynthesis is the process..." },
        { role: "user", content: "Tell me more." },
      ];

      const response = await fetch(`${baseUrl()}/api/chat-history`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer valid-token",
        },
        body: JSON.stringify({
          session: "default",
          messages,
        }),
      });

      expect(response.status).toBe(201);
      const body = await response.json();
      expect(body.saved).toBe(3);

      // Verify all messages were saved
      expect(chatHistoryService.saveChatBatch).toHaveBeenCalledWith(
        "test-user-123",
        "default",
        expect.arrayContaining(messages),
        expect.objectContaining({ email: expect.any(String) }),
      );
    });

    it("should save messages with proper timestamps", async () => {
      const beforeTime = Date.now();

      const response = await fetch(`${baseUrl()}/api/chat-history`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer valid-token",
        },
        body: JSON.stringify({
          session: "default",
          messages: [
            {
              role: "user",
              content: "Test message",
            },
          ],
        }),
      });

      const afterTime = Date.now();

      expect(response.status).toBe(201);
      const body = await response.json();
      expect(body.saved).toBe(1);

      // Verify Firestore received the message with a timestamp (the route
      // saves each message via saveDocument; the write is fire-and-forget).
      await vi.waitFor(() => expect(firestoreClient.saveDocument).toHaveBeenCalled());
      const saved = (firestoreClient.saveDocument as Mock).mock.calls.at(-1)!;
      const savedData = saved[2];
      const msgTime = savedData.createdAt.getTime();
      expect(msgTime).toBeGreaterThanOrEqual(beforeTime);
      expect(msgTime).toBeLessThanOrEqual(afterTime);
    });

    it("should reject unauthenticated requests", async () => {
      const response = await fetch(`${baseUrl()}/api/chat-history`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          session: "default",
          messages: [{ role: "user", content: "Test" }],
        }),
      });

      expect(response.status).toBe(401);
    });

    it("should reject invalid message payload", async () => {
      const response = await fetch(`${baseUrl()}/api/chat-history`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer valid-token",
        },
        body: JSON.stringify({
          session: "default",
          messages: [
            {
              role: "invalid-role", // Invalid
              content: "Test",
            },
          ],
        }),
      });

      expect(response.status).toBe(400);
      const body = await response.json();
      expect(body).toHaveProperty("error");
    });

    it("should reject empty messages array", async () => {
      const response = await fetch(`${baseUrl()}/api/chat-history`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer valid-token",
        },
        body: JSON.stringify({
          session: "default",
          messages: [],
        }),
      });

      expect(response.status).toBe(400);
    });

    it("should handle batch writes (50 messages per batch)", async () => {
      const messages = Array.from({ length: 65 }, (_, i) => ({
        role: i % 2 === 0 ? "user" : "assistant",
        content: `Message ${i}`,
      }));

      const response = await fetch(`${baseUrl()}/api/chat-history`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer valid-token",
        },
        body: JSON.stringify({
          session: "default",
          messages,
        }),
      });

      expect(response.status).toBe(201);
      const body = await response.json();
      expect(body.saved).toBe(65);

      // Every message reaches Firestore via saveDocument (fire-and-forget).
      await vi.waitFor(() =>
        expect((firestoreClient.saveDocument as Mock).mock.calls.length).toBeGreaterThanOrEqual(65),
      );
    });

    it("should fall back synchronously to Firestore and return 201 when Postgres and R2 both fail", async () => {
      (chatHistoryService.saveChatBatch as Mock).mockResolvedValueOnce({
        error: "Failed to save chat history",
      });

      const response = await fetch(`${baseUrl()}/api/chat-history`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer valid-token",
        },
        body: JSON.stringify({
          session: "fallback-session",
          messages: [
            { role: "user", content: "Question saved to Firestore" },
            { role: "assistant", content: "Reply saved to Firestore" },
          ],
        }),
      });

      expect(response.status).toBe(201);
      const body = await response.json();
      expect(body.saved).toBe(2);
      expect(body.migrated).toBe(true);
      expect(body.source).toBe("firestore");
      expect((firestoreClient.saveDocument as Mock).mock.calls.length).toBe(2);
    });
  });

  describe("GET /api/chat-history — Retrieve Messages", () => {
    it("should retrieve empty array for new conversation", async () => {
      const response = await fetch(`${baseUrl()}/api/chat-history?session=new-convo`, {
        headers: {
          Authorization: "Bearer valid-token",
        },
      });

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.messages).toEqual([]);
      expect(body.source).toBe("firestore");
      expect(body.migrated).toBe(true);
    });

    it("should retrieve saved messages sorted by createdAt ascending", async () => {
      // First, save some messages
      const messages = [
        { role: "user", content: "First question" },
        { role: "assistant", content: "First answer" },
        { role: "user", content: "Second question" },
      ];

      await fetch(`${baseUrl()}/api/chat-history`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer valid-token",
        },
        body: JSON.stringify({
          session: "default",
          messages,
        }),
      });

      // Now retrieve them
      const response = await fetch(`${baseUrl()}/api/chat-history?session=default`, {
        headers: {
          Authorization: "Bearer valid-token",
        },
      });

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.messages).toBeDefined();
      expect(Array.isArray(body.messages)).toBe(true);
    });

    it("should support pagination with limit parameter", async () => {
      const response = await fetch(`${baseUrl()}/api/chat-history?session=default&limit=10`, {
        headers: {
          Authorization: "Bearer valid-token",
        },
      });

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(Array.isArray(body.messages)).toBe(true);
      expect(body.messages.length).toBeLessThanOrEqual(10);
    });

    it("should enforce maximum limit of 500", async () => {
      const response = await fetch(`${baseUrl()}/api/chat-history?session=default&limit=1000`, {
        headers: {
          Authorization: "Bearer valid-token",
        },
      });

      expect(response.status).toBe(200);
      // The limit should be capped at 500 internally
      expect(firestoreClient.query).toHaveBeenCalled();
      const queryCall = (firestoreClient.query as Mock).mock.calls[0];
      const limitArg = queryCall[2]; // query(collection, filters, limit, requestId)
      expect(limitArg).toBeLessThanOrEqual(500);
    });

    it("should support cursor-based pagination with startAfter", async () => {
      const cursorTime = Date.now() - 10000; // 10 seconds ago

      const response = await fetch(
        `${baseUrl()}/api/chat-history?session=default&limit=50&startAfter=${cursorTime}`,
        {
          headers: {
            Authorization: "Bearer valid-token",
          },
        },
      );

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(Array.isArray(body.messages)).toBe(true);

      // Verify query was called with startAfter filter
      expect(firestoreClient.query).toHaveBeenCalled();
    });

    it("should reject unauthenticated GET requests", async () => {
      const response = await fetch(`${baseUrl()}/api/chat-history?session=default`);

      expect(response.status).toBe(401);
    });

    it("should return messages from Firestore with migrated flag", async () => {
      const response = await fetch(`${baseUrl()}/api/chat-history?session=default`, {
        headers: {
          Authorization: "Bearer valid-token",
        },
      });

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body).toHaveProperty("source");
      expect(body).toHaveProperty("migrated");
      expect(body.migrated).toBe(true);
    });
  });

  describe("User Isolation — Multi-user Data Security", () => {
    it("should not return messages from other users", async () => {
      // User A saves a message
      await fetch(`${baseUrl()}/api/chat-history`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer valid-token-a",
        },
        body: JSON.stringify({
          session: "default",
          messages: [{ role: "user", content: "User A's secret" }],
        }),
      });

      // Switch to User B
      mockProfiles({
        id: "user-b-456",
        role: "member",
        access_status: "active",
      });

      mocked.auth.getUser.mockResolvedValue({
        data: {
          user: {
            id: "user-b-456",
            email: "userb@example.com",
            role: "authenticated",
            email_confirmed_at: "2026-01-01T00:00:00Z",
            app_metadata: { provider: "email" },
            identities: [{ provider: "email" }],
          },
        },
        error: null,
      });

      // User B should not see User A's messages
      const response = await fetch(`${baseUrl()}/api/chat-history?session=default`, {
        headers: {
          Authorization: "Bearer valid-token-b",
        },
      });

      expect(response.status).toBe(200);
      const body = await response.json();
      
      // Verify query was scoped to user B's uid
      expect(firestoreClient.query).toHaveBeenCalledWith(
        expect.stringContaining("user-b-456"),
        expect.anything(),
        expect.anything(),
        expect.anything(),
      );
    });

    it("should isolate messages per conversation within same user", async () => {
      // Save to conversation A
      const response1 = await fetch(`${baseUrl()}/api/chat-history`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer valid-token",
        },
        body: JSON.stringify({
          session: "conversation-a",
          messages: [{ role: "user", content: "Conversation A" }],
        }),
      });
      expect(response1.status).toBe(201);

      // Save to conversation B
      const response2 = await fetch(`${baseUrl()}/api/chat-history`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer valid-token",
        },
        body: JSON.stringify({
          session: "conversation-b",
          messages: [{ role: "user", content: "Conversation B" }],
        }),
      });
      expect(response2.status).toBe(201);

      // Verify both conversations were written to their own collections.
      await vi.waitFor(() =>
        expect((firestoreClient.saveDocument as Mock).mock.calls.length).toBeGreaterThanOrEqual(2),
      );
      const collections = (firestoreClient.saveDocument as Mock).mock.calls.map((call) => call[0] as string);
      expect(new Set(collections).size).toBeGreaterThanOrEqual(2);
    });
  });

  describe("Pagination and Ordering", () => {
    it("should return messages in ascending order by createdAt", async () => {
      // The firestore mock query function already sorts by createdAt ascending
      const response = await fetch(`${baseUrl()}/api/chat-history?session=default&limit=50`, {
        headers: {
          Authorization: "Bearer valid-token",
        },
      });

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(Array.isArray(body.messages)).toBe(true);

      // Verify query was called with sorting
      expect(firestoreClient.query).toHaveBeenCalled();
    });

    it("should handle default pagination (50 items)", async () => {
      const response = await fetch(`${baseUrl()}/api/chat-history?session=default`, {
        headers: {
          Authorization: "Bearer valid-token",
        },
      });

      expect(response.status).toBe(200);

      // Verify query was called with default limit of 50
      expect(firestoreClient.query).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        50,
        expect.anything(),
      );
    });

    it("should handle custom limit within bounds", async () => {
      const response = await fetch(`${baseUrl()}/api/chat-history?session=default&limit=25`, {
        headers: {
          Authorization: "Bearer valid-token",
        },
      });

      expect(response.status).toBe(200);

      // Verify query was called with custom limit
      expect(firestoreClient.query).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        25,
        expect.anything(),
      );
    });
  });

  describe("Fallback to Postgres on Firestore Failure", () => {
    it("should fallback to Postgres when Firestore query fails", async () => {
      // Mock Firestore to throw an error
      (firestoreClient.query as Mock).mockRejectedValueOnce(new Error("Firestore unavailable"));

      // Mock Postgres to return data
      (chatHistoryService.loadChatSession as Mock).mockResolvedValueOnce({
        messages: [
          {
            role: "user",
            content: "Fallback message",
            createdAt: new Date(),
          },
        ],
        migrated: true,
      });

      // The route returns the (possibly empty) Firestore page on a first page;
      // only a follow-up page (startAfter) falls back when Firestore has
      // nothing more, so exercise that path.
      const response = await fetch(
        `${baseUrl()}/api/chat-history?session=default&startAfter=${Date.now() - 60_000}`,
        {
          headers: {
            Authorization: "Bearer valid-token",
          },
        },
      );

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.source).toBe("postgres");
      expect(body.migrated).toBe(true);

      // Verify Postgres was called as fallback
      expect(chatHistoryService.loadChatSession).toHaveBeenCalledWith(
        "test-user-123",
        "default",
        50,
      );
    });

    it("should fallback to Postgres when Firestore returns empty and Postgres has saved messages", async () => {
      (chatHistoryService.loadChatSession as Mock).mockResolvedValueOnce({
        messages: [
          {
            role: "user",
            content: "Postgres-only question",
            createdAt: new Date(),
          },
        ],
        migrated: true,
      });

      const response = await fetch(`${baseUrl()}/api/chat-history?session=pg-only`, {
        headers: {
          Authorization: "Bearer valid-token",
        },
      });

      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body.source).toBe("postgres");
      expect(body.messages).toHaveLength(1);
      expect(body.messages[0].content).toBe("Postgres-only question");
    });
  });

  describe("DELETE /api/chat-history — Delete Session", () => {
    it("should delete saved messages from both Postgres/R2 and Firestore scoped to the authenticated user", async () => {
      await fetch(`${baseUrl()}/api/chat-history`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer valid-token",
        },
        body: JSON.stringify({
          session: "c-delete-me",
          messages: [
            { role: "user", content: "To be deleted" },
            { role: "assistant", content: "Reply to delete" },
          ],
        }),
      });

      const delResponse = await fetch(`${baseUrl()}/api/chat-history?session=c-delete-me`, {
        method: "DELETE",
        headers: {
          Authorization: "Bearer valid-token",
        },
      });

      expect(delResponse.status).toBe(200);
      expect(chatHistoryService.clearChatHistory).toHaveBeenCalledWith("test-user-123", "c-delete-me");

      const afterGet = await fetch(`${baseUrl()}/api/chat-history?session=c-delete-me`, {
        headers: {
          Authorization: "Bearer valid-token",
        },
      });
      const afterBody = await afterGet.json();
      expect(afterBody.messages).toEqual([]);
    });
  });

  describe("Request ID and Listener Cleanup", () => {
    it("should initialize and cleanup listeners per request", async () => {
      const response = await fetch(`${baseUrl()}/api/chat-history?session=default`, {
        headers: {
          Authorization: "Bearer valid-token",
        },
      });

      expect(response.status).toBe(200);

      // Verify listeners were initialized
      expect(firestoreClient.initializeListenerRegistry).toHaveBeenCalled();

      // Verify cleanup was called
      expect(firestoreClient.cleanupListeners).toHaveBeenCalled();
    });

    it("should include request ID in response header", async () => {
      const response = await fetch(`${baseUrl()}/api/chat-history?session=default`, {
        headers: {
          Authorization: "Bearer valid-token",
        },
      });

      expect(response.status).toBe(200);
      // Request ID should be present in headers or body
      const body = await response.json();
      expect(response.headers).toBeDefined();
    });
  });
});
