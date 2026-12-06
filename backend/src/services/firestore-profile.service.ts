import { logger } from "../lib/logger.js";
import { getDocument, saveDocument } from "./firestore-client.js";
import { getFirestore } from "../storage/firebase-admin.js";

/**
 * User profile data model for Firestore persistence.
 */
export interface UserProfile {
  displayName: string;
  email: string;
  avatar?: string; // URL or cloud storage path
  tier: "Member" | "Plus" | "Pro" | "Owner";
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Internal representation of profile data stored in Firestore.
 * Timestamps are stored as Firebase server timestamps that are converted to Dates on retrieval.
 */
interface FirestoreProfileData {
  displayName: string;
  email: string;
  avatar?: string;
  tier: "Member" | "Plus" | "Pro" | "Owner";
  createdAt: any; // Firestore Timestamp
  updatedAt: any; // Firestore Timestamp
}

/**
 * Mask sensitive user information in logs.
 * @param uid User ID
 * @returns Masked UID (first 8 chars + "...")
 */
function maskUid(uid: string): string {
  return uid.substring(0, 8) + "...";
}

/**
 * Mask email address in logs.
 * @param email Email address
 * @returns Masked email (first 3 chars + "***@domain")
 */
function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  if (!domain) return "[MASKED]";
  return name.substring(0, 3) + "***@" + domain;
}

/**
 * Convert Firestore server timestamp to Date object.
 * @param timestamp Firestore timestamp
 * @returns Date object or null if conversion fails
 */
function convertFirestoreTimestamp(timestamp: any): Date | null {
  if (!timestamp) return null;
  
  // Firestore timestamps have .toDate() method in client SDK
  // In Admin SDK, they are Timestamp objects
  if (typeof timestamp.toDate === "function") {
    return timestamp.toDate();
  }
  
  // Fallback: if it's already a Date, return it
  if (timestamp instanceof Date) {
    return timestamp;
  }
  
  // Fallback: try to parse as number (milliseconds since epoch)
  if (typeof timestamp === "number") {
    return new Date(timestamp);
  }
  
  return null;
}

/**
 * Save or update a user profile in Firestore.
 * Writes to users/{uid}/profile document with merge semantics.
 * Updates the updatedAt timestamp to current server time.
 *
 * @param uid User ID (Firebase UID)
 * @param profile User profile data to save
 * @param requestId Optional request ID for correlation logging
 * @returns Promise that resolves when save completes
 * @throws {FirestoreError} If save operation fails (permanent error) or after all retries exhausted (transient error)
 *
 * @example
 * await saveProfile('user123', {
 *   displayName: 'John Doe',
 *   email: 'john@example.com',
 *   avatar: 'https://example.com/avatar.jpg',
 *   tier: 'Plus',
 *   createdAt: new Date(),
 *   updatedAt: new Date(),
 * });
 */
export async function saveProfile(
  uid: string,
  profile: UserProfile,
  requestId?: string,
): Promise<void> {
  const startTime = Date.now();

  const db = getFirestore();
  if (!db) {
    logger.warn("[FirestoreProfile] Firestore not configured; saveProfile is a no-op", {
      uid: maskUid(uid),
      status: "skipped",
      ...(requestId ? { requestId } : {}),
    });
    return;
  }

  try {
    // Build data object with server timestamp for updatedAt
    // Note: We use a simple timestamp for now; in production, use Firebase's serverTimestamp()
    // by passing a special marker that the write layer handles
    const profileData: Record<string, any> = {
      displayName: profile.displayName,
      email: profile.email,
      tier: profile.tier,
      updatedAt: new Date(),
    };

    // Include optional fields
    if (profile.avatar) {
      profileData.avatar = profile.avatar;
    }

    // Set createdAt only if this is a new profile (we don't overwrite existing)
    // We'll add it to the data, but merge:true means existing createdAt stays
    profileData.createdAt = new Date();

    // Firestore doc paths need an even segment count: the profile lives at
    // the `users/{uid}` document. The previous `users/{uid}` + docId "profile"
    // built the 3-segment path `users/{uid}/profile`, which Firestore rejects
    // ("collectionPath must point to a collection") and made every sign-in 500.
    const collection = "users";
    const docId = uid;

    await saveDocument(collection, docId, profileData, requestId);

    const durationMs = Date.now() - startTime;
    logger.info(`[FirestoreProfile] Profile saved uid=${maskUid(uid)} Duration=${durationMs}ms`, {
      uid: maskUid(uid),
      tier: profile.tier,
      durationMs,
      operation: "saveProfile",
      status: "success",
      ...(requestId ? { requestId } : {}),
    });
  } catch (err) {
    const durationMs = Date.now() - startTime;
    logger.error("[FirestoreProfile] Failed to save profile", {
      uid: maskUid(uid),
      error: err instanceof Error ? err.message : String(err),
      errorCode: (err as any)?.code,
      errorType: (err as any)?.isTransient ? "transient" : "permanent",
      durationMs,
      operation: "saveProfile",
      status: "failed",
      ...(requestId ? { requestId } : {}),
    });
    throw err;
  }
}

/**
 * Retrieve a user profile from Firestore.
 * Fetches from users/{uid}/profile document.
 * Returns null if profile doesn't exist (graceful degradation).
 *
 * @param uid User ID (Firebase UID)
 * @param requestId Optional request ID for correlation logging
 * @returns Promise resolving to UserProfile or null if not found
 * @throws {FirestoreError} If retrieval fails (permanent error) or after all retries exhausted (transient error)
 *
 * @example
 * const profile = await getProfile('user123');
 * if (profile) {
 *   console.log(profile.displayName, profile.tier);
 * }
 */
export async function getProfile(
  uid: string,
  requestId?: string,
): Promise<UserProfile | null> {
  const startTime = Date.now();

  const db = getFirestore();
  if (!db) {
    logger.warn("[FirestoreProfile] Firestore not configured; getProfile returns null", {
      uid: maskUid(uid),
      status: "skipped",
      ...(requestId ? { requestId } : {}),
    });
    return null;
  }

  try {
    const collection = "users";
    const docId = uid;

    // Fetch the profile document
    const data = await getDocument(collection, docId, requestId);

    if (!data) {
      const durationMs = Date.now() - startTime;
      logger.info("[FirestoreProfile] Profile not found (returning null)", {
        uid: maskUid(uid),
        durationMs,
        operation: "getProfile",
        status: "not_found",
        ...(requestId ? { requestId } : {}),
      });
      return null;
    }

    const firestoreData = data as FirestoreProfileData;

    // Convert Firestore timestamps to Date objects
    const createdAt = convertFirestoreTimestamp(firestoreData.createdAt);
    const updatedAt = convertFirestoreTimestamp(firestoreData.updatedAt);

    if (!createdAt || !updatedAt) {
      const durationMs = Date.now() - startTime;
      logger.error("[FirestoreProfile] Invalid timestamps in profile document", {
        uid: maskUid(uid),
        hasCreatedAt: !!createdAt,
        hasUpdatedAt: !!updatedAt,
        durationMs,
        operation: "getProfile",
        status: "invalid_data",
        ...(requestId ? { requestId } : {}),
      });
      return null;
    }

    const profile: UserProfile = {
      displayName: firestoreData.displayName,
      email: firestoreData.email,
      tier: firestoreData.tier,
      createdAt,
      updatedAt,
    };

    if (firestoreData.avatar) {
      profile.avatar = firestoreData.avatar;
    }

    const durationMs = Date.now() - startTime;
    logger.info(`[FirestoreProfile] Profile retrieved uid=${maskUid(uid)} Duration=${durationMs}ms`, {
      uid: maskUid(uid),
      tier: profile.tier,
      durationMs,
      operation: "getProfile",
      status: "success",
      ...(requestId ? { requestId } : {}),
    });

    return profile;
  } catch (err) {
    const durationMs = Date.now() - startTime;
    logger.error("[FirestoreProfile] Failed to retrieve profile", {
      uid: maskUid(uid),
      error: err instanceof Error ? err.message : String(err),
      errorCode: (err as any)?.code,
      errorType: (err as any)?.isTransient ? "transient" : "permanent",
      durationMs,
      operation: "getProfile",
      status: "failed",
      ...(requestId ? { requestId } : {}),
    });
    // Graceful degradation: return null on retrieval failure
    return null;
  }
}

/**
 * Initialize a new user profile on first Firebase login.
 * Creates users/{uid}/profile with default tier (Member).
 * Sets both createdAt and updatedAt to server timestamp.
 * Skips initialization if profile already exists (idempotent).
 *
 * @param uid User ID (Firebase UID)
 * @param email User's email address
 * @param displayName User's display name
 * @param requestId Optional request ID for correlation logging
 * @returns Promise that resolves when initialization completes
 * @throws {FirestoreError} If initialization fails (permanent error) or after all retries exhausted (transient error)
 *
 * @example
 * await initializeProfile('user123', 'john@example.com', 'John Doe');
 * // Creates profile with tier='Member' if not already present
 */
export async function initializeProfile(
  uid: string,
  email: string,
  displayName: string,
  requestId?: string,
): Promise<void> {
  const startTime = Date.now();

  const db = getFirestore();
  if (!db) {
    logger.warn("[FirestoreProfile] Firestore not configured; initializeProfile is a no-op", {
      uid: maskUid(uid),
      status: "skipped",
      ...(requestId ? { requestId } : {}),
    });
    return;
  }

  try {
    // Check if profile already exists
    const collection = "users";
    const docId = uid;

    const existingData = await getDocument(collection, docId, requestId);

    if (existingData) {
      const durationMs = Date.now() - startTime;
      logger.info("[FirestoreProfile] Profile already exists; skipping initialization", {
        uid: maskUid(uid),
        durationMs,
        operation: "initializeProfile",
        status: "already_exists",
        ...(requestId ? { requestId } : {}),
      });
      return;
    }

    // Create new profile with default tier
    const profileData: Record<string, any> = {
      displayName,
      email,
      tier: "Member", // Default tier for new users
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await saveDocument(collection, docId, profileData, requestId);

    const durationMs = Date.now() - startTime;
    logger.info("[FirestoreProfile] Profile initialized uid=" + maskUid(uid) + " tier=Member Duration=" + durationMs + "ms", {
      uid: maskUid(uid),
      tier: "Member",
      durationMs,
      operation: "initializeProfile",
      status: "created",
      ...(requestId ? { requestId } : {}),
    });
  } catch (err) {
    const durationMs = Date.now() - startTime;
    logger.error("[FirestoreProfile] Failed to initialize profile", {
      uid: maskUid(uid),
      error: err instanceof Error ? err.message : String(err),
      errorCode: (err as any)?.code,
      errorType: (err as any)?.isTransient ? "transient" : "permanent",
      durationMs,
      operation: "initializeProfile",
      status: "failed",
      ...(requestId ? { requestId } : {}),
    });
    throw err;
  }
}

export default {
  saveProfile,
  getProfile,
  initializeProfile,
};
