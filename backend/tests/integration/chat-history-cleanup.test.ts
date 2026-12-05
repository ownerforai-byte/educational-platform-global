import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { cleanupListeners, forceCleanupAllListeners, initializeListenerRegistry, addListener } from "../../src/services/firestore-client.js";

/**
 * Chat history controller integration test focusing on listener cleanup.
 * Tests the cleanup mechanism that is used in try-finally blocks.
 * Since the controller properly initializes registries and cleans them up,
 * this test suite verifies the cleanup flow works correctly.
 */

describe("[Integration] Chat History — Listener Cleanup Flow", () => {
  afterEach(async () => {
    // Force cleanup after each test
    await forceCleanupAllListeners();
  });

  describe("Listener cleanup in GET request flow", () => {
    it("should initialize registry and cleanup for GET request", async () => {
      const requestId = "get-flow-test-123";

      // Simulate what the controller does
      initializeListenerRegistry(requestId);
      const unsubscribe = () => console.log("cleaned");
      addListener(requestId, unsubscribe);

      // Verify listener was added
      let cleanedUp = await cleanupListeners(requestId);
      expect(cleanedUp).toBe(1);

      // Verify registry is cleaned up (second cleanup should return 0)
      cleanedUp = await cleanupListeners(requestId);
      expect(cleanedUp).toBe(0);
    });

    it("should handle GET request with no listeners", async () => {
      const requestId = "get-no-listeners-123";

      initializeListenerRegistry(requestId);
      // No listeners added

      const cleanedUp = await cleanupListeners(requestId);
      expect(cleanedUp).toBe(0);
    });
  });

  describe("Listener cleanup in POST request flow", () => {
    it("should initialize registry and cleanup for POST request", async () => {
      const requestId = "post-flow-test-123";

      initializeListenerRegistry(requestId);
      const unsubscribe1 = () => console.log("cleaned-1");
      const unsubscribe2 = () => console.log("cleaned-2");

      addListener(requestId, unsubscribe1);
      addListener(requestId, unsubscribe2);

      const cleanedUp = await cleanupListeners(requestId);
      expect(cleanedUp).toBe(2);
    });

    it("should handle POST request with batch operations", async () => {
      const requestId = "post-batch-flow-test-123";

      initializeListenerRegistry(requestId);

      // Simulate multiple listeners for batch operations
      for (let i = 0; i < 5; i++) {
        addListener(requestId, () => console.log(`cleaned-${i}`));
      }

      const cleanedUp = await cleanupListeners(requestId);
      expect(cleanedUp).toBe(5);
    });
  });

  describe("Listener cleanup in DELETE request flow", () => {
    it("should initialize registry and cleanup for DELETE request", async () => {
      const requestId = "delete-flow-test-123";

      initializeListenerRegistry(requestId);
      const unsubscribe = () => console.log("cleaned");

      addListener(requestId, unsubscribe);

      const cleanedUp = await cleanupListeners(requestId);
      expect(cleanedUp).toBe(1);
    });
  });

  describe("Request ID isolation", () => {
    it("should maintain separate registries for different request IDs", async () => {
      const reqId1 = "req-isolation-1";
      const reqId2 = "req-isolation-2";

      initializeListenerRegistry(reqId1);
      initializeListenerRegistry(reqId2);

      addListener(reqId1, () => console.log("cleaned-1"));
      addListener(reqId2, () => console.log("cleaned-2a"));
      addListener(reqId2, () => console.log("cleaned-2b"));

      // Clean up req1 (should only clean 1 listener)
      let cleanedUp = await cleanupListeners(reqId1);
      expect(cleanedUp).toBe(1);

      // Clean up req2 (should clean 2 listeners)
      cleanedUp = await cleanupListeners(reqId2);
      expect(cleanedUp).toBe(2);

      // Both should be fully cleaned
      cleanedUp = await cleanupListeners(reqId1);
      expect(cleanedUp).toBe(0);
      cleanedUp = await cleanupListeners(reqId2);
      expect(cleanedUp).toBe(0);
    });
  });

  describe("Error scenarios with cleanup", () => {
    it("should cleanup listeners even when unsubscribe throws", async () => {
      const requestId = "error-cleanup-test-123";

      initializeListenerRegistry(requestId);

      const errorUnsubscribe = () => {
        throw new Error("Unsubscribe failed");
      };
      const normalUnsubscribe = () => console.log("cleaned");

      addListener(requestId, errorUnsubscribe);
      addListener(requestId, normalUnsubscribe);

      // Should not throw even though one unsubscribe errors
      const cleanedUp = await cleanupListeners(requestId);
      expect(cleanedUp).toBe(2);
    });

    it("should cleanup all listeners on force cleanup", async () => {
      // Create multiple registries with listeners
      for (let i = 0; i < 5; i++) {
        const reqId = `force-cleanup-req-${i}`;
        initializeListenerRegistry(reqId);
        addListener(reqId, () => console.log(`cleaned-${i}`));
      }

      const totalCleaned = await forceCleanupAllListeners();
      expect(totalCleaned).toBe(5);

      // Verify all are cleaned
      const secondCleanup = await forceCleanupAllListeners();
      expect(secondCleanup).toBe(0);
    });
  });

  describe("Memory leak prevention", () => {
    it("should not leak listener registries on repeated operations", async () => {
      // Simulate many requests that initialize and cleanup
      const registryCleanups: number[] = [];

      for (let i = 0; i < 20; i++) {
        const reqId = `leak-test-req-${i}`;
        initializeListenerRegistry(reqId);
        addListener(reqId, () => console.log("cleaned"));
        const cleaned = await cleanupListeners(reqId);
        registryCleanups.push(cleaned);
      }

      // Each request should have cleaned up 1 listener
      expect(registryCleanups).toEqual(Array(20).fill(1));

      // No orphaned registries should remain
      const finalCleanup = await forceCleanupAllListeners();
      expect(finalCleanup).toBe(0);
    });

    it("should handle concurrent cleanup operations", async () => {
      const promises = [];

      // Create registries and clean them up concurrently
      for (let i = 0; i < 10; i++) {
        const reqId = `concurrent-req-${i}`;
        initializeListenerRegistry(reqId);
        addListener(reqId, () => console.log(`cleaned-${i}`));

        promises.push(cleanupListeners(reqId));
      }

      const results = await Promise.all(promises);
      expect(results).toEqual(Array(10).fill(1));

      // Verify no orphaned registries
      const finalCleanup = await forceCleanupAllListeners();
      expect(finalCleanup).toBe(0);
    });
  });

  describe("Try-finally cleanup pattern", () => {
    it("should simulate controller GET endpoint cleanup pattern", async () => {
      const requestId = "pattern-get-123";
      let cleanupExecuted = false;

      try {
        initializeListenerRegistry(requestId);
        addListener(requestId, () => console.log("cleaned"));
        // Simulate endpoint logic
      } finally {
        const cleaned = await cleanupListeners(requestId);
        cleanupExecuted = cleaned === 1;
      }

      expect(cleanupExecuted).toBe(true);
    });

    it("should cleanup even when endpoint throws", async () => {
      const requestId = "pattern-error-123";
      let cleanupExecuted = false;

      try {
        try {
          initializeListenerRegistry(requestId);
          addListener(requestId, () => console.log("cleaned"));
          // Simulate endpoint error
          throw new Error("Endpoint failed");
        } finally {
          const cleaned = await cleanupListeners(requestId);
          cleanupExecuted = cleaned === 1;
        }
      } catch (err) {
        // Expected error from endpoint
      }

      expect(cleanupExecuted).toBe(true);
    });
  });
});
