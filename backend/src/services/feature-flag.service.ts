import { supabaseAdmin } from "../db/supabase.js";
import { FeatureFlag, FeatureTier, canAccessFeature } from "../types/feature-flag.js";

/**
 * Feature Flag Service
 *
 * Core logic for feature flag evaluation:
 * - Check if a feature is enabled
 * - Verify tier access
 * - Cache flags in memory (optional, default 5-minute TTL)
 */

class FeatureFlagService {
  private flagCache: Map<string, { flag: FeatureFlag | null; expiresAt: number }> = new Map();
  private readonly CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

  /**
   * Check if a feature is enabled for a specific user tier
   *
   * @param flagName Name of the feature flag (e.g., "veer_chat_v2")
   * @param userTier User's current tier
   * @returns true if feature is enabled AND user tier has access, false otherwise
   *
   * @example
   * // Check if Veer Chat is available for a Plus user
   * const canUseVeer = await service.isFeatureEnabledForTier("veer_chat_v2", "plus");
   * if (!canUseVeer) {
   *   return res.status(403).json({ error: "Upgrade to Plus for this feature" });
   * }
   */
  async isFeatureEnabledForTier(flagName: string, userTier: FeatureTier): Promise<boolean> {
    const flag = await this.getFlag(flagName);

    // Flag not found or globally disabled
    if (!flag || !flag.enabled) {
      return false;
    }

    // Check tier access
    return canAccessFeature(userTier, flag.tierAccess);
  }

  /**
   * Fetch a feature flag by name, with optional caching
   */
  async getFlag(flagName: string, useCache = true): Promise<FeatureFlag | null> {
    // Check cache first
    if (useCache) {
      const cached = this.flagCache.get(flagName);
      if (cached && cached.expiresAt > Date.now()) {
        return cached.flag;
      }
      this.flagCache.delete(flagName);
    }

    // Query Supabase
    try {
      const { data, error } = await supabaseAdmin
        .from("feature_flags")
        .select("*")
        .eq("name", flagName)
        .single();

      if (error) {
        // Not found is not an error
        if (error.code === "PGRST116") {
          if (useCache) {
            this.flagCache.set(flagName, {
              flag: null,
              expiresAt: Date.now() + this.CACHE_TTL_MS,
            });
          }
          return null;
        }
        throw error;
      }

      const flag: FeatureFlag = data;

      // Cache the result
      if (useCache) {
        this.flagCache.set(flagName, {
          flag,
          expiresAt: Date.now() + this.CACHE_TTL_MS,
        });
      }

      return flag;
    } catch (error) {
      console.error(`[FeatureFlagService] Error fetching flag "${flagName}":`, error);
      return null;
    }
  }

  /**
   * Fetch all flags, with optional caching
   */
  async getAllFlags(useCache = true): Promise<FeatureFlag[]> {
    const cacheKey = "__all_flags__";

    // Check cache
    if (useCache) {
      const cached = this.flagCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        return (cached.flag as any) || [];
      }
    }

    try {
      const { data, error } = await supabaseAdmin
        .from("feature_flags")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const flags: FeatureFlag[] = data || [];

      // Cache the result
      if (useCache) {
        this.flagCache.set(cacheKey, {
          flag: flags as any,
          expiresAt: Date.now() + this.CACHE_TTL_MS,
        });
      }

      return flags;
    } catch (error) {
      console.error("[FeatureFlagService] Error fetching all flags:", error);
      return [];
    }
  }

  /**
   * Invalidate cache for a specific flag (call after updating/creating a flag)
   *
   * @param flagName Name of the flag to invalidate
   */
  invalidateCache(flagName: string): void {
    this.flagCache.delete(flagName);
    this.flagCache.delete("__all_flags__");
  }

  /**
   * Clear entire cache
   */
  clearCache(): void {
    this.flagCache.clear();
  }

  /**
   * Get cache statistics (for debugging)
   */
  getCacheStats() {
    const stats = {
      cacheSize: this.flagCache.size,
      entries: [] as { key: string; expiresIn: number }[],
    };

    this.flagCache.forEach((value, key) => {
      stats.entries.push({
        key,
        expiresIn: Math.max(0, value.expiresAt - Date.now()),
      });
    });

    return stats;
  }
}

// Export singleton instance
export const featureFlagService = new FeatureFlagService();
