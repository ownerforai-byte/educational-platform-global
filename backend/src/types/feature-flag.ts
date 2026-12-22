/**
 * Feature Flag System Types
 *
 * Supabase table: `feature_flags`
 * Purpose: Enable/disable features, control tier access, support versioning + rollback
 */

export type FeatureTier = "visitor" | "member" | "plus" | "pro" | "owner";

/**
 * Feature flag record from Supabase
 */
export interface FeatureFlag {
  /** Supabase ID (auto-generated UUID) */
  id: string;

  /** Human-readable flag name (e.g., "veer_chat_v2", "ai_image_gen") */
  name: string;

  /** Whether this flag is globally enabled */
  enabled: boolean;

  /** Human description of what this flag controls */
  description: string;

  /**
   * Minimum tier required to access this feature
   * - "visitor": feature available to all
   * - "member": requires Member tier or higher
   * - "plus": requires Plus tier or higher
   * - "pro": requires Pro tier or higher
   * - "owner": owner only
   */
  tierAccess: FeatureTier;

  /** Version number for this flag (supports rollback) */
  version: number;

  /** Created timestamp */
  createdAt: string; // ISO 8601

  /** Last updated timestamp */
  updatedAt: string; // ISO 8601

  /** User ID who created this flag */
  createdBy: string;

  /** User ID who last updated this flag */
  updatedBy: string;

  /** Optional metadata for future use */
  metadata?: Record<string, unknown>;
}

/**
 * Request payload for creating a new feature flag
 */
export interface CreateFeatureFlagRequest {
  name: string;
  enabled: boolean;
  description: string;
  tierAccess: FeatureTier;
  metadata?: Record<string, unknown>;
}

/**
 * Request payload for updating a feature flag
 */
export interface UpdateFeatureFlagRequest {
  enabled?: boolean;
  description?: string;
  tierAccess?: FeatureTier;
  metadata?: Record<string, unknown>;
}

/**
 * Response payload for flag API endpoints
 */
export interface FeatureFlagResponse {
  ok: boolean;
  data: FeatureFlag;
}

/**
 * Response payload for listing flags
 */
export interface ListFeatureFlagsResponse {
  ok: boolean;
  data: FeatureFlag[];
}

/**
 * Tier hierarchy for access control
 */
export const TIER_HIERARCHY: Record<FeatureTier, number> = {
  visitor: 0,
  member: 1,
  plus: 2,
  pro: 3,
  owner: 4,
};

/**
 * Check if a user tier can access a feature
 */
export function canAccessFeature(userTier: FeatureTier, requiredTier: FeatureTier): boolean {
  return TIER_HIERARCHY[userTier] >= TIER_HIERARCHY[requiredTier];
}

/**
 * Example feature flags (reference)
 */
export const EXAMPLE_FLAGS = {
  VEER_CHAT_V2: {
    name: "veer_chat_v2",
    description: "Verner AI chat with improved prompts",
    tierAccess: "plus" as FeatureTier,
  },
  AI_IMAGE_GENERATION: {
    name: "ai_image_gen",
    description: "AI-powered image generation",
    tierAccess: "pro" as FeatureTier,
  },
  OFFLINE_SYNC: {
    name: "offline_sync",
    description: "Offline queue merging",
    tierAccess: "member" as FeatureTier,
  },
};
