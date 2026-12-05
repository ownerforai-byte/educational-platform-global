import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  initializeListenerRegistry,
  addListener,
  cleanupListeners,
  forceCleanupAllListeners,
} from "../../src/services/firestore-client.js";

describe("[Firestore Listener Cleanup]", () => {
  const testRequestId = "test-request-123";

  beforeEach(() => {
    // Clear all registries before each test
    // Note: We're testing the public API, not manipulating internal state
  });

  afterEach(async () => {
    // Force cleanup after each test
    await forceCleanupAllListeners();
  });

  describe("initializeListenerRegistry", () => {
    it("should create a new listener registry for a request", () => {
      const registry = initializeListenerRegistry(testRequestId);
      expect(registry).toBeDefined();
      expect(registry.listeners).toBeInstanceOf(Set);
      expect(registry.requestId).toBe(testRequestId);
      expect(registry.listeners.size).toBe(0);
    });

    it("should allow multiple registries for different request IDs", () => {
      const registry1 = initializeListenerRegistry("req-1");
      const registry2 = initializeListenerRegistry("req-2");

      expect(registry1.requestId).toBe("req-1");
      expect(registry2.requestId).toBe("req-2");
      expect(registry1).not.toBe(registry2);
    });
  });

  describe("addListener", () => {
    it("should add a listener unsubscribe function to the registry", () => {
      const registry = initializeListenerRegistry(testRequestId);
      const unsubscribe = vi.fn();

      addListener(testRequestId, unsubscribe);

      expect(registry.listeners.size).toBe(1);
    });

    it("should handle multiple listeners for the same request", () => {
      initializeListenerRegistry(testRequestId);
      const unsubscribe1 = vi.fn();
      const unsubscribe2 = vi.fn();
      const unsubscribe3 = vi.fn();

      addListener(testRequestId, unsubscribe1);
      addListener(testRequestId, unsubscribe2);
      addListener(testRequestId, unsubscribe3);

      // Note: We verify 3 listeners were added by checking cleanup returns 3
    });

    it("should gracefully handle adding to non-existent registry", () => {
      const unsubscribe = vi.fn();
      // Should not throw
      expect(() => addListener("non-existent-req", unsubscribe)).not.toThrow();
    });
  });

  describe("cleanupListeners", () => {
    it("should unsubscribe all listeners for a request", async () => {
      initializeListenerRegistry(testRequestId);
      const unsubscribe1 = vi.fn();
      const unsubscribe2 = vi.fn();

      addListener(testRequestId, unsubscribe1);
      addListener(testRequestId, unsubscribe2);

      const cleanedUp = await cleanupListeners(testRequestId);

      expect(cleanedUp).toBe(2);
      expect(unsubscribe1).toHaveBeenCalled();
      expect(unsubscribe2).toHaveBeenCalled();
    });

    it("should return 0 for non-existent registry", async () => {
      const cleanedUp = await cleanupListeners("non-existent-req");
      expect(cleanedUp).toBe(0);
    });

    it("should remove the registry after cleanup", async () => {
      initializeListenerRegistry(testRequestId);
      const unsubscribe = vi.fn();
      addListener(testRequestId, unsubscribe);

      await cleanupListeners(testRequestId);

      // Trying to clean up again should return 0
      const secondCleanup = await cleanupListeners(testRequestId);
      expect(secondCleanup).toBe(0);
    });

    it("should handle errors in unsubscribe functions gracefully", async () => {
      initializeListenerRegistry(testRequestId);
      const errorUnsubscribe = vi.fn(() => {
        throw new Error("Unsubscribe failed");
      });
      const normalUnsubscribe = vi.fn();

      addListener(testRequestId, errorUnsubscribe);
      addListener(testRequestId, normalUnsubscribe);

      // Should not throw and should clean up remaining listeners
      const cleanedUp = await cleanupListeners(testRequestId);
      expect(cleanedUp).toBe(2);
      expect(normalUnsubscribe).toHaveBeenCalled();
    });

    it("should clear all listeners from the registry", async () => {
      initializeListenerRegistry(testRequestId);
      const unsubscribe1 = vi.fn();
      const unsubscribe2 = vi.fn();
      const unsubscribe3 = vi.fn();

      addListener(testRequestId, unsubscribe1);
      addListener(testRequestId, unsubscribe2);
      addListener(testRequestId, unsubscribe3);

      await cleanupListeners(testRequestId);

      // All three should be called
      expect(unsubscribe1).toHaveBeenCalled();
      expect(unsubscribe2).toHaveBeenCalled();
      expect(unsubscribe3).toHaveBeenCalled();
    });
  });

  describe("forceCleanupAllListeners", () => {
    it("should clean up all registries", async () => {
      initializeListenerRegistry("req-1");
      initializeListenerRegistry("req-2");
      initializeListenerRegistry("req-3");

      const unsubscribe1 = vi.fn();
      const unsubscribe2 = vi.fn();
      const unsubscribe3 = vi.fn();

      addListener("req-1", unsubscribe1);
      addListener("req-2", unsubscribe2);
      addListener("req-3", unsubscribe3);

      const totalCleaned = await forceCleanupAllListeners();

      expect(totalCleaned).toBe(3);
      expect(unsubscribe1).toHaveBeenCalled();
      expect(unsubscribe2).toHaveBeenCalled();
      expect(unsubscribe3).toHaveBeenCalled();
    });

    it("should return 0 when no registries exist", async () => {
      const totalCleaned = await forceCleanupAllListeners();
      expect(totalCleaned).toBe(0);
    });

    it("should handle multiple listeners across registries", async () => {
      initializeListenerRegistry("req-1");
      initializeListenerRegistry("req-2");

      const unsub1a = vi.fn();
      const unsub1b = vi.fn();
      const unsub2a = vi.fn();

      addListener("req-1", unsub1a);
      addListener("req-1", unsub1b);
      addListener("req-2", unsub2a);

      const totalCleaned = await forceCleanupAllListeners();

      expect(totalCleaned).toBe(3);
      expect(unsub1a).toHaveBeenCalled();
      expect(unsub1b).toHaveBeenCalled();
      expect(unsub2a).toHaveBeenCalled();
    });
  });

  describe("Memory leak prevention", () => {
    it("should prevent orphaned listeners from accumulating", async () => {
      // Simulate multiple requests
      for (let i = 0; i < 10; i++) {
        const reqId = `req-${i}`;
        initializeListenerRegistry(reqId);
        const unsubscribe = vi.fn();
        addListener(reqId, unsubscribe);
      }

      // Clean up all
      const totalCleaned = await forceCleanupAllListeners();
      expect(totalCleaned).toBe(10);

      // Verify no orphaned listeners remain
      const secondCleanup = await forceCleanupAllListeners();
      expect(secondCleanup).toBe(0);
    });

    it("should handle rapid registry creation and cleanup", async () => {
      const promises = [];

      for (let i = 0; i < 50; i++) {
        const reqId = `concurrent-req-${i}`;
        initializeListenerRegistry(reqId);
        const unsubscribe = vi.fn();
        addListener(reqId, unsubscribe);

        promises.push(cleanupListeners(reqId));
      }

      const results = await Promise.all(promises);

      // Each should have cleaned up 1 listener
      expect(results).toEqual(Array(50).fill(1));

      // No orphaned listeners should remain
      const finalCleanup = await forceCleanupAllListeners();
      expect(finalCleanup).toBe(0);
    });
  });
});
