/**
 * React Hook: useFeatureFlag
 *
 * Usage in any Compose:
 * const isEnabled = useFeatureFlag("veer_chat_v2");
 * if (!isEnabled) return <UpgradePrompt />;
 */

import { useEffect, useState, useContext } from "react";
import { FeatureFlagContext } from "./FeatureFlagProvider";

/**
 * Hook to check if a feature is enabled for the current user
 *
 * @param flagName Name of the feature flag
 * @returns true if feature is enabled and user has tier access
 *
 * @example
 * const { data: session } = useSession();
 * const isVeerChatEnabled = useFeatureFlag("veer_chat_v2");
 *
 * if (!isVeerChatEnabled) {
 *   return <div>Veer Chat requires Plus tier</div>;
 * }
 *
 * return <VeerChat />;
 */
export function useFeatureFlag(flagName: string): boolean {
  const context = useContext(FeatureFlagContext);

  if (!context) {
    console.warn(
      `[useFeatureFlag] Hook called outside FeatureFlagProvider context. Flag "${flagName}" will be treated as disabled.`,
    );
    return false;
  }

  const { isEnabled } = context;

  // Check if flag is enabled for current user tier
  // This will trigger a re-render if flags update
  return isEnabled(flagName);
}

/**
 * Hook to get the full flag object
 *
 * @param flagName Name of the feature flag
 * @returns The full FeatureFlag object or null
 *
 * @example
 * const flag = useFeatureFlagObject("veer_chat_v2");
 * if (flag?.metadata?.betaFeature) {
 *   return <BetaBadge />;
 * }
 */
export function useFeatureFlagObject(flagName: string) {
  const context = useContext(FeatureFlagContext);

  if (!context) {
    return null;
  }

  const { getFlag } = context;
  return getFlag(flagName);
}

/**
 * Hook to get all flags (for admin panels or debugging)
 *
 * @returns Array of all FeatureFlag objects
 *
 * @example
 * const flags = useAllFeatureFlags();
 * return (
 *   <div>
 *     {flags.map(flag => (
 *       <FeatureFlagRow key={flag.id} flag={flag} />
 *     ))}
 *   </div>
 * );
 */
export function useAllFeatureFlags() {
  const context = useContext(FeatureFlagContext);

  if (!context) {
    return [];
  }

  const { getAllFlags } = context;
  return getAllFlags();
}
