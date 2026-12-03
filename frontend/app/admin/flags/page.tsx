"use client";

import { useState, useEffect } from "react";
import { useFeatureFlag } from "@/lib/feature-flags/useFeatureFlag";
import { ConfirmDialog } from "@/features/admin/components/ConfirmDialog";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface FeatureFlagItem {
  id: string;
  name: string;
  enabled: boolean;
  description: string;
  tierAccess: "visitor" | "member" | "plus" | "pro" | "owner";
  version: number;
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, any>;
}

/**
 * Feature Toggles Section — Admin panel for managing feature flags
 *
 * Allows owner to:
 * - View all active flags
 * - Create new flags
 * - Enable/disable existing flags
 * - Trigger kill switch for broken flags
 * - View version history
 * - Rollback to previous versions
 */
export default function FeaturesPage() {
  const [flags, setFlags] = useState<FeatureFlagItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFlag, setSelectedFlag] = useState<FeatureFlagItem | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Fetch flags from backend API
  useEffect(() => {
    const fetchFlags = async () => {
      try {
        const response = await fetch("/api/admin/flags", {
          headers: { "Content-Type": "application/json" },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch flags: ${response.statusText}`);
        }

        const data = await response.json();
        setFlags(data.data || []);
        setError(null);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(message);
        console.error("Error fetching flags:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFlags();
  }, []);

  const handleToggleFlag = async (flagId: string, currentFlag: FeatureFlagItem) => {
    try {
      const response = await fetch(`/api/admin/flags/${flagId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: !currentFlag.enabled,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update flag: ${response.statusText}`);
      }

      const data = await response.json();
      setFlags(flags.map((f) => (f.id === flagId ? data.data : f)));
    } catch (err) {
      console.error("Error toggling flag:", err);
      setError(err instanceof Error ? err.message : "Failed to toggle flag");
    }
  };

  const handleKillSwitch = async (flagId: string) => {
    try {
      const response = await fetch(`/api/admin/flags/${flagId}/kill-switch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Failed to trigger kill switch: ${response.statusText}`);
      }

      const data = await response.json();
      setFlags(flags.map((f) => (f.id === flagId ? data.data : f)));
    } catch (err) {
      console.error("Error triggering kill switch:", err);
      setError(err instanceof Error ? err.message : "Failed to trigger kill switch");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/admin"
            className="flex items-center gap-2 text-slate-400 hover:text-slate-300 mb-4"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Admin
          </Link>
          <h1 className="text-4xl font-bold text-white mb-2">Feature Toggles</h1>
          <p className="text-slate-300">
            Manage feature flags, versions, and kill switches
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-900/30 border border-red-700 rounded-lg text-red-200">
            {error}
          </div>
        )}

        {/* Buttons */}
        <div className="mb-6 flex gap-3">
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            {showCreateForm ? "Cancel" : "Create New Flag"}
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="text-slate-400">Loading feature flags...</div>
          </div>
        )}

        {/* Flags List */}
        {!loading && flags.length > 0 && (
          <div className="grid gap-4">
            {flags.map((flag) => (
              <div
                key={flag.id}
                className="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-slate-600 transition-colors"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">
                      {flag.name}
                    </h3>
                    <p className="text-slate-400">{flag.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        flag.enabled
                          ? "bg-green-900/30 text-green-300"
                          : "bg-red-900/30 text-red-300"
                      }`}
                    >
                      {flag.enabled ? "Enabled" : "Disabled"}
                    </span>
                    <span className="px-3 py-1 rounded-full text-sm bg-slate-700 text-slate-300">
                      v{flag.version}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                  <div>
                    <div className="text-slate-500">Access Level</div>
                    <div className="text-white capitalize">{flag.tierAccess}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Created</div>
                    <div className="text-white">
                      {new Date(flag.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Updated</div>
                    <div className="text-white">
                      {new Date(flag.updatedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">ID</div>
                    <div className="text-white font-mono text-xs truncate">{flag.id}</div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => handleToggleFlag(flag.id, flag)}
                    className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm transition-colors"
                  >
                    {flag.enabled ? "Disable" : "Enable"}
                  </button>
                  <ConfirmDialog
                    title="Kill Switch"
                    description="This will immediately disable the feature flag and increment the version. All clients will be notified instantly."
                    confirmText="Kill It"
                    isDangerous
                    onConfirm={() => handleKillSwitch(flag.id)}
                  >
                    <button
                      disabled={!flag.enabled}
                      className={`px-3 py-2 rounded text-sm transition-colors ${
                        flag.enabled
                          ? "bg-red-900/50 hover:bg-red-900 text-red-300 cursor-pointer"
                          : "bg-slate-700 text-slate-500 cursor-not-allowed"
                      }`}
                    >
                      Kill Switch
                    </button>
                  </ConfirmDialog>
                  <button
                    onClick={() => setSelectedFlag(flag)}
                    className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm transition-colors"
                  >
                    View History
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && flags.length === 0 && (
          <div className="text-center py-12 bg-slate-800 border border-slate-700 rounded-lg">
            <div className="text-slate-400 mb-4">No feature flags created yet</div>
            <button
              onClick={() => setShowCreateForm(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Create First Flag
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
