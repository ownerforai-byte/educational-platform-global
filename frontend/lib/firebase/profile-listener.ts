"use client";

import { useEffect, useState, useRef } from "react";
import { collection, doc, onSnapshot, type DocumentData, type Unsubscribe } from "firebase/firestore";
import { getClientFirestore } from "@/lib/firebase/firestore-client";
import type { PublicProfile } from "@/lib/api/profile";

/**
 * React hook for real-time Firestore listener on user profile.
 *
 * Sets up a real-time listener via onSnapshot() for a user's profile document
 * stored at `user/{uid}/profile` in Firestore. The hook automatically:
 * - Subscribes to profile changes on mount
 * - Updates state when the profile document changes
 * - Cleans up the listener on unmount
 * - Handles errors gracefully with error state
 *
 * @param uid - Firebase user ID to listen for
 *
 * @returns An object containing:
 *   - profile: The current profile data, or null if not loaded yet
 *   - loading: Whether the initial snapshot is being fetched
 *   - error: Any error that occurred during listening, or null if successful
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const uid = "user123";
 *   const { profile, loading, error } = useFirestoreProfileListener(uid);
 *
 *   if (loading) return <div>Loading profile...</div>;
 *   if (error) return <div>Error: {error}</div>;
 *   if (!profile) return <div>No profile found</div>;
 *
 *   return <div>{profile.fullName}</div>;
 * }
 * ```
 */
export function useFirestoreProfileListener(uid: string) {
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const unsubscribeRef = useRef<Unsubscribe | null>(null);

  useEffect(() => {
    // Guard: Firestore not available
    const db = getClientFirestore();
    if (!db) {
      setLoading(false);
      setError("Firestore is not configured");
      return;
    }

    // Guard: No UID provided
    if (!uid || !uid.trim()) {
      setProfile(null);
      setLoading(false);
      setError(null);
      return;
    }

    // Set up the real-time listener
    try {
      const profileDocRef = doc(db, "user", uid, "profile");
      unsubscribeRef.current = onSnapshot(
        profileDocRef,
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as DocumentData;
            // Map Firestore document to PublicProfile interface
            const profile: PublicProfile = {
              id: uid,
              fullName: String(data.fullName ?? ""),
              username: data.username ? String(data.username) : null,
              bio: data.bio ? String(data.bio) : null,
              location: data.location ? String(data.location) : null,
              website: data.website ? String(data.website) : null,
              plan: data.plan ? String(data.plan) : null,
              role: data.role ? String(data.role) : null,
              visibility: String(data.visibility ?? "public"),
              avatarUrl: data.avatarUrl ? String(data.avatarUrl) : null,
              coverUrl: data.coverUrl ? String(data.coverUrl) : null,
              extras: data.extras && typeof data.extras === "object" ? data.extras : {},
            };
            setProfile(profile);
            setError(null);
          } else {
            // Document doesn't exist
            setProfile(null);
            setError(null);
          }
          setLoading(false);
        },
        (err) => {
          // Error listening to document changes
          const errorMsg = err instanceof Error ? err.message : String(err);
          setError(errorMsg);
          setLoading(false);
          console.warn(`[profile-listener] Error listening to profile for uid ${uid}:`, err);
        },
      );
    } catch (err) {
      // Error setting up listener
      const errorMsg = err instanceof Error ? err.message : String(err);
      setError(errorMsg);
      setLoading(false);
      console.warn(`[profile-listener] Failed to set up listener for uid ${uid}:`, err);
      return;
    }

    // Cleanup on unmount or when uid changes
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [uid]);

  return { profile, loading, error };
}
