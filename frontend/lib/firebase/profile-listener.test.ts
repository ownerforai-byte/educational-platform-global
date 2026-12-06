import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useFirestoreProfileListener } from "@/lib/firebase/profile-listener";
import { getClientFirestore } from "@/lib/firebase/firestore-client";
import type { PublicProfile } from "@/lib/api/profile";

// Mock Firestore modules
vi.mock("@/lib/firebase/firestore-client");

vi.mock("firebase/firestore", () => ({
  doc: vi.fn((db, ...path) => ({ path })),
  onSnapshot: vi.fn(),
  collection: vi.fn(),
  Timestamp: { now: () => new Date() },
}));

describe("useFirestoreProfileListener", () => {
  const mockUid = "test-user-123";
  const mockProfile: PublicProfile = {
    id: mockUid,
    fullName: "John Doe",
    username: "johndoe",
    bio: "Test bio",
    location: "Test City",
    website: "https://example.com",
    plan: "free",
    role: "user",
    visibility: "public",
    avatarUrl: "https://example.com/avatar.jpg",
    coverUrl: "https://example.com/cover.jpg",
    extras: {
      occupation: "Engineer",
      skills: "React, TypeScript",
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("should handle Firestore not configured gracefully", async () => {
    vi.mocked(getClientFirestore).mockReturnValue(null);

    const { result } = renderHook(() => useFirestoreProfileListener(mockUid));

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe("Firestore is not configured");
    expect(result.current.profile).toBeNull();
  });

  it("should handle empty uid gracefully", async () => {
    vi.mocked(getClientFirestore).mockReturnValue({} as any);

    const { result } = renderHook(() => useFirestoreProfileListener(""));

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.profile).toBeNull();
  });

  it("should update profile state on successful snapshot", async () => {
    const mockDb = {} as any;
    vi.mocked(getClientFirestore).mockReturnValue(mockDb);

    let onSnapshotCallback: ((snap: any) => void) | null = null;

    const { onSnapshot } = await import("firebase/firestore");
    vi.mocked(onSnapshot).mockImplementation((ref, onNext) => {
      onSnapshotCallback = onNext;
      return () => {}; // unsubscribe function
    });

    const { result } = renderHook(() => useFirestoreProfileListener(mockUid));

    expect(result.current.loading).toBe(true);

    // Simulate snapshot with data
    if (onSnapshotCallback) {
      onSnapshotCallback({
        exists: () => true,
        data: () => mockProfile,
      });
    }

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.profile).toEqual(mockProfile);
      expect(result.current.error).toBeNull();
    });
  });

  it("should handle snapshot with no document", async () => {
    const mockDb = {} as any;
    vi.mocked(getClientFirestore).mockReturnValue(mockDb);

    let onSnapshotCallback: ((snap: any) => void) | null = null;

    const { onSnapshot } = await import("firebase/firestore");
    vi.mocked(onSnapshot).mockImplementation((ref, onNext) => {
      onSnapshotCallback = onNext;
      return () => {}; // unsubscribe function
    });

    const { result } = renderHook(() => useFirestoreProfileListener(mockUid));

    if (onSnapshotCallback) {
      onSnapshotCallback({
        exists: () => false,
        data: () => undefined,
      });
    }

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.profile).toBeNull();
      expect(result.current.error).toBeNull();
    });
  });

  it("should handle listener errors gracefully", async () => {
    const mockDb = {} as any;
    vi.mocked(getClientFirestore).mockReturnValue(mockDb);

    let onErrorCallback: ((err: Error) => void) | null = null;

    const { onSnapshot } = await import("firebase/firestore");
    vi.mocked(onSnapshot).mockImplementation((ref, onNext, onError) => {
      onErrorCallback = onError;
      return () => {}; // unsubscribe function
    });

    const { result } = renderHook(() => useFirestoreProfileListener(mockUid));

    if (onErrorCallback) {
      onErrorCallback(new Error("Permission denied"));
    }

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe("Permission denied");
      expect(result.current.profile).toBeNull();
    });
  });

  it("should cleanup listener on unmount", async () => {
    const mockDb = {} as any;
    const mockUnsubscribe = vi.fn();

    vi.mocked(getClientFirestore).mockReturnValue(mockDb);

    const { onSnapshot } = await import("firebase/firestore");
    vi.mocked(onSnapshot).mockReturnValue(mockUnsubscribe);

    const { unmount } = renderHook(() => useFirestoreProfileListener(mockUid));

    unmount();

    expect(mockUnsubscribe).toHaveBeenCalled();
  });

  it("should handle profile data with null optional fields", async () => {
    const mockDb = {} as any;
    let onSnapshotCallback: ((snap: any) => void) | null = null;

    vi.mocked(getClientFirestore).mockReturnValue(mockDb);

    const { onSnapshot } = await import("firebase/firestore");
    vi.mocked(onSnapshot).mockImplementation((ref, onNext) => {
      onSnapshotCallback = onNext;
      return () => {}; // unsubscribe function
    });

    const { result } = renderHook(() => useFirestoreProfileListener(mockUid));

    if (onSnapshotCallback) {
      onSnapshotCallback({
        exists: () => true,
        data: () => ({
          fullName: "Jane Doe",
          username: null,
          bio: null,
          location: null,
          website: null,
          plan: null,
          role: null,
          visibility: "private",
          avatarUrl: null,
          coverUrl: null,
          extras: null,
        }),
      });
    }

    await waitFor(() => {
      expect(result.current.profile).toMatchObject({
        id: mockUid,
        fullName: "Jane Doe",
        username: null,
        bio: null,
        visibility: "private",
        extras: {},
      });
    });
  });
});
