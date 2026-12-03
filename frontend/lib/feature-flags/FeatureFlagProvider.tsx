"use client";

import React, { createContext, useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "@/providers/auth-provider";
import { FeatureFlag, FeatureTier } from "./types";
import { featureFlagClient } from "./client-sdk";
import { initializeWebSocketListener, onFlagUpdate, closeWebSocketListener } from "./websocket-listener";

export interface FeatureFlagContextType {
  /**
   * Check if a feature is enabled for current user tier
   */
  isEnabled: (flagName: string, userTier?: FeatureTier) => boolean;

  /**
   * Get a flag object by name
   */
  getFlag: (flagName: string) => FeatureFlag | null;

  /**
   * Get all cached flags
   */
  getAllFlags: () => FeatureFlag[];

  /**
   * Force refresh flags from server
   */
  refreshFlags: () => Promise<void>;

  /**
   * Whether flags have finished loading
   */
  isLoading: boolean;
}

export const FeatureFlagContext = createContext<FeatureFlagContextType | null>(null);

export interface FeatureFlagProviderProps {
  children: React.ReactNode;
}

/**
 * Provider component that wraps your app
 *
 * Usage:
 * <FeatureFlagProvider>
 *   <YourApp />
 * </FeatureFlagProvider>
 *
 * Features:
 * - WebSocket real-time updates (falls back to polling)
 * - 60-second polling interval for clients without WebSocket
 * - In-memory caching with 5-minute TTL
 * - Automatic re-fetching on updates
 */
export function FeatureFlagProvider({ children }: FeatureFlagProviderProps) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [, setUpdateCount] = useState(0);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const unsubscribeWSRef = useRef<(() => void) | null>(null);
  const pollingIntervalIdRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize feature flag client on mount
  useEffect(() => {
    const init = async () => {
      try {
        await featureFlagClient.init();
      } catch (error) {
        console.error("[FeatureFlagProvider] Init failed:", error);
      } finally {
        setIsLoading(false);
      }
    };

    init();

    // Subscribe to flag changes (local client updates)
    const unsubscribe = featureFlagClient.subscribe(() => {
      // Trigger re-render when flags change
      setUpdateCount((prev) => prev + 1);
    });

    return () => {
      unsubscribe();
      featureFlagClient.destroy();
    };
  }, []);

  // Setup WebSocket listener with polling fallback
  useEffect(() => {
    // Initialize WebSocket
    initializeWebSocketListener().catch(() => {
      console.log("[FeatureFlagProvider] WebSocket not available, using polling fallback");
    });

    // Setup WebSocket listener for real-time updates
    unsubscribeWSRef.current = onFlagUpdate((event) => {
      console.log("[FeatureFlagProvider] Flag update from WebSocket:", event.type);

      // Refresh flags on any update
      featureFlagClient.fetchFlags?.().then(() => {
        setUpdateCount((prev) => prev + 1);
      });
    });

    // Setup polling fallback (60-second interval)
    pollingIntervalIdRef.current = setInterval(() => {
      console.log("[FeatureFlagProvider] Polling flags (WebSocket fallback)");
      featureFlagClient.fetchFlags?.().then(() => {
        setUpdateCount((prev) => prev + 1);
      });
    }, 60000); // 60 seconds

    // Cleanup
    return () => {
      if (unsubscribeWSRef.current) {
        unsubscribeWSRef.current();
      }
      if (pollingIntervalIdRef.current) {
        clearInterval(pollingIntervalIdRef.current);
      }
      closeWebSocketListener();
    };
  }, []);

  // Get user tier from session
  const userTier: FeatureTier =
    user?.role === "owner"
      ? "owner"
      : ((user?.plan as FeatureTier | undefined) ?? "visitor");

  // Helper: check if flag is enabled for current user
  const isEnabled = useCallback(
    (flagName: string, tier: FeatureTier = userTier): boolean => {
      return featureFlagClient.isEnabled(flagName, tier);
    },
    [userTier],
  );

  // Helper: get flag object
  const getFlag = useCallback((flagName: string): FeatureFlag | null => {
    return featureFlagClient.getFlag(flagName);
  }, []);

  // Helper: get all flags
  const getAllFlags = useCallback((): FeatureFlag[] => {
    return featureFlagClient.getAllFlags();
  }, []);

  // Helper: refresh flags
  const refreshFlags = useCallback(async () => {
    await featureFlagClient.fetchFlags?.();
  }, []);

  const value: FeatureFlagContextType = {
    isEnabled,
    getFlag,
    getAllFlags,
    refreshFlags,
    isLoading,
  };

  return <FeatureFlagContext.Provider value={value}>{children}</FeatureFlagContext.Provider>;
}
