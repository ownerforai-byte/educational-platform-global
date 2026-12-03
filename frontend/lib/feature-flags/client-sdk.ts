/**
 * Frontend Feature Flag Client SDK
 *
 * Usage:
 * 1. Wrap app with FeatureFlagProvider
 * 2. Use useFeatureFlag() hook in any component
 * 3. Flags are fetched on mount, then polled every 60 seconds
 * 4. WebSocket updates flags in real-time (if server supports)
 */

import { FeatureFlag, FeatureTier } from "./types";

class FeatureFlagClient {
  private flags: Map<string, FeatureFlag> = new Map();
  private initialized = false;
  private pollInterval: ReturnType<typeof setInterval> | null = null;
  private ws: WebSocket | null = null;
  private listeners: Set<() => void> = new Set();

  constructor(
    private apiBase: string = process.env.NEXT_PUBLIC_API_URL || "https://api.ravikisan.com.np",
  ) {}

  /**
   * Initialize the client: fetch flags and start polling
   */
  async init(): Promise<void> {
    if (this.initialized) return;

    try {
      await this.fetchFlagsInternal();
      this.startPolling();
      this.connectWebSocket();
      this.initialized = true;
    } catch (error) {
      console.error("[FeatureFlagClient] Init failed:", error);
      this.initialized = false;
    }
  }

  /**
   * Fetch all flags from the API (public method for SDK)
   */
  async fetchFlags(): Promise<void> {
    return this.fetchFlagsInternal();
  }

  /**
   * Internal fetch method
   */
  private async fetchFlagsInternal(): Promise<void> {
    try {
      const res = await fetch(`${this.apiBase}/api/admin/flags`, {
        headers: {
          Authorization: `Bearer ${this.getAuthToken()}`,
        },
      });

      if (!res.ok) {
        console.warn(
          `[FeatureFlagClient] Fetch flags failed with status ${res.status}`,
        );
        return;
      }

      const data = await res.json();
      const flags = data.data || [];

      this.flags.clear();
      flags.forEach((flag: FeatureFlag) => {
        this.flags.set(flag.name, flag);
      });

      this.notifyListeners();
    } catch (error) {
      console.error("[FeatureFlagClient] Fetch flags error:", error);
    }
  }

  /**
   * Check if a feature is enabled for the current user
   *
   * @param flagName Name of the flag
   * @param userTier User's current tier (fetched from auth context)
   * @returns true if enabled and user has tier access
   */
  isEnabled(flagName: string, userTier: FeatureTier): boolean {
    const flag = this.flags.get(flagName);
    if (!flag || !flag.enabled) return false;

    // Check tier access using the shared hierarchy
    const tierHierarchy: Record<FeatureTier, number> = {
      visitor: 0,
      member: 1,
      plus: 2,
      pro: 3,
      owner: 4,
    };

    return tierHierarchy[userTier] >= tierHierarchy[flag.tierAccess];
  }

  /**
   * Get a flag object by name
   */
  getFlag(flagName: string): FeatureFlag | null {
    return this.flags.get(flagName) || null;
  }

  /**
   * Get all cached flags
   */
  getAllFlags(): FeatureFlag[] {
    return Array.from(this.flags.values());
  }

  /**
   * Subscribe to flag changes
   */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Notify all listeners of flag changes
   */
  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener());
  }

  /**
   * Start polling for flag updates (every 60 seconds)
   */
  private startPolling(): void {
    if (this.pollInterval) clearInterval(this.pollInterval);

    this.pollInterval = setInterval(() => {
      this.fetchFlags();
    }, 60_000); // 60 seconds
  }

  /**
   * Connect to WebSocket for real-time flag updates
   */
  private connectWebSocket(): void {
    try {
      const wsUrl = this.apiBase.replace("https://", "wss://").replace("http://", "ws://");
      this.ws = new WebSocket(`${wsUrl}/ws/feature-flags`);

      this.ws.onopen = () => {
        console.log("[FeatureFlagClient] WebSocket connected");
        // Send auth token
        const token = this.getAuthToken();
        if (token) {
          this.ws?.send(JSON.stringify({ type: "auth", token }));
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === "flag_updated") {
            // A flag was updated on the server; re-fetch all flags
            this.fetchFlagsInternal();
          }
        } catch (error) {
          console.error("[FeatureFlagClient] WebSocket message parse error:", error);
        }
      };

      this.ws.onerror = (error) => {
        console.error("[FeatureFlagClient] WebSocket error:", error);
      };

      this.ws.onclose = () => {
        console.log("[FeatureFlagClient] WebSocket closed");
        this.ws = null;
      };
    } catch (error) {
      console.warn("[FeatureFlagClient] WebSocket connection failed (falling back to polling):", error);
    }
  }

  /**
   * Get current auth token (from local storage or session)
   */
  private getAuthToken(): string | null {
    // This is a placeholder; real implementation would get token from auth context
    if (typeof window === "undefined") return null;
    return localStorage.getItem("auth_token");
  }

  /**
   * Cleanup: stop polling and close WebSocket
   */
  destroy(): void {
    if (this.pollInterval) clearInterval(this.pollInterval);
    if (this.ws) this.ws.close();
    this.listeners.clear();
  }
}

export const featureFlagClient = new FeatureFlagClient();
