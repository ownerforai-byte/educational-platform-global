/**
 * Firebase Cloud Storage for profile avatars — Tier 2 storage.
 *
 * Uploaded avatars are stored in gs://bucket/users/{uid}/profile/avatar/{filename}.
 * Signed URLs expire after 7 days.
 *
 * When Firebase Admin is not configured, all functions return null and uploads
 * fall back to R2 (or fail if R2 is also unavailable).
 */
import type { Readable } from "node:stream";
import { getStorageBucket } from "./firebase-admin.js";

export type CloudStorageUploadResult = {
  path: string;
  signedUrl: string;
};

/**
 * Check if Cloud Storage is available for avatar uploads.
 */
export function isCloudStorageActive(): boolean {
  const bucket = getStorageBucket();
  return bucket !== null;
}

/**
 * Upload a processed avatar image buffer to Cloud Storage.
 * Returns the Cloud Storage path and a signed URL (expires in 7 days).
 *
 * @param userId Firebase user ID
 * @param filename Sanitized filename (e.g., avatar-1735689600.webp)
 * @param buffer Processed image buffer
 * @param contentType MIME type (e.g., image/webp)
 * @returns Object with path and signed URL, or null if Cloud Storage is unavailable
 */
export async function uploadAvatarToCloudStorage(
  userId: string,
  filename: string,
  buffer: Buffer,
  contentType: string,
): Promise<CloudStorageUploadResult | null> {
  const bucket = getStorageBucket();
  if (!bucket) return null;

  const cloudPath = `users/${userId}/profile/avatar/${filename}`;
  const file = bucket.file(cloudPath);

  try {
    await file.save(buffer, {
      metadata: {
        contentType,
        cacheControl: "public, max-age=604800", // 7 days
      },
    });

    // Generate signed URL valid for 7 days
    const [signedUrl] = await file.getSignedUrl({
      version: "v4",
      action: "read",
      expires: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days in ms
    });

    return {
      path: cloudPath,
      signedUrl,
    };
  } catch (err) {
    throw new Error(
      `Failed to upload avatar to Cloud Storage: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
}

/**
 * Delete an avatar from Cloud Storage.
 * Best-effort: does not throw if the file is already missing.
 *
 * @param cloudPath Cloud Storage path (e.g., users/{uid}/profile/avatar/{filename})
 * @returns true if deleted, false if not found or Cloud Storage unavailable
 */
export async function deleteAvatarFromCloudStorage(
  cloudPath: string,
): Promise<boolean> {
  const bucket = getStorageBucket();
  if (!bucket) return false;

  try {
    const file = bucket.file(cloudPath);
    await file.delete();
    return true;
  } catch (err) {
    // Check if error is "not found" (file already deleted, which is OK)
    if (
      err instanceof Error &&
      (err.message.includes("404") ||
        err.message.includes("Not Found") ||
        err.message.includes("ENOENT") ||
        err.message.includes("No such object"))
    ) {
      return false;
    }
    // Log but don't throw for other errors — best effort cleanup
    console.warn(`Failed to delete avatar from Cloud Storage at ${cloudPath}:`, err);
    return false;
  }
}

/**
 * Extract filename from a Cloud Storage avatar path.
 * Assumes path format: users/{uid}/profile/avatar/{filename}
 */
export function extractFilenameFromCloudPath(cloudPath: string): string {
  const parts = cloudPath.split("/");
  return parts[parts.length - 1];
}
