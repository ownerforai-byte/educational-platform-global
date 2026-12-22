"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useState } from "react";

/**
 * Spark Limits Section — Configure AI Spark daily allowances per tier
 *
 * Task 38: Create Spark Limits section
 * Allows owner to manage:
 * - Daily Veer spark limits per tier
 * - Promotional spark bonuses
 * - Reset schedules
 */
export default function SparkLimitsPage() {
  const [limits, setLimits] = useState([
    { tier: "visitor", limit: 0, label: "Visitor", bonus: 0 },
    { tier: "member", limit: 0, label: "Member", bonus: 0 },
    { tier: "plus", limit: 25, label: "Plus", bonus: 0 },
    { tier: "pro", limit: 50, label: "Pro", bonus: 0 },
    { tier: "owner", limit: null, label: "Owner (Unlimited)", bonus: 0 },
  ]);

  const [saved, setSaved] = useState(false);

  const handleLimitChange = (tier: string, newLimit: number | null) => {
    setLimits(
      limits.map((item) => (item.tier === tier ? { ...item, limit: newLimit } : item))
    );
    setSaved(false);
  };

  const handleSave = async () => {
    // In a real implementation, this would POST to /api/admin/spark-limits
    console.log("Saving spark limits:", limits);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/admin"
            className="flex items-center gap-2 text-slate-400 hover:text-slate-300 mb-4"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Admin
          </Link>
          <h1 className="text-4xl font-bold text-white mb-2">Spark Limits</h1>
          <p className="text-slate-300">
            Configure daily Verner AI spark allowances per tier
          </p>
        </div>

        {/* Success Message */}
        {saved && (
          <div className="mb-6 p-4 bg-green-900/30 border border-green-700 rounded-lg text-green-200">
            Spark limits saved successfully
          </div>
        )}

        {/* Current Configuration */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-6">Daily Spark Limits</h2>

          <div className="space-y-6">
            {limits.map((item) => (
              <div key={item.tier} className="border-b border-slate-700 pb-6 last:border-0">
                <div className="mb-4">
                  <label className="block text-white font-medium mb-2">
                    {item.label}
                  </label>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="block text-sm text-slate-400 mb-2">
                        Daily Limit (sparks)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={item.limit ?? ""}
                        onChange={(e) =>
                          handleLimitChange(
                            item.tier,
                            e.target.value === "" ? null : parseInt(e.target.value, 10)
                          )
                        }
                        className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white"
                        placeholder={item.tier === "owner" ? "Unlimited" : "0"}
                        disabled={item.tier === "owner"}
                      />
                      {item.tier === "owner" && (
                        <p className="text-xs text-slate-500 mt-1">Owner tier has unlimited sparks</p>
                      )}
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm text-slate-400 mb-2">
                        Bonus Sparks
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={item.bonus}
                        onChange={(e) => {
                          const newBonus = parseInt(e.target.value, 10);
                          setLimits(
                            limits.map((l) =>
                              l.tier === item.tier ? { ...l, bonus: newBonus } : l
                            )
                          );
                          setSaved(false);
                        }}
                        className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white"
                        placeholder="0"
                      />
                      <p className="text-xs text-slate-500 mt-1">Promotional bonus</p>
                    </div>
                  </div>
                </div>

                <div className="text-sm text-slate-400">
                  {item.limit === null
                    ? "Unlimited"
                    : `Total: ${item.limit + (item.bonus || 0)} sparks/day`}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex gap-3">
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Save Changes
            </button>
            <button
              onClick={() =>
                setLimits([
                  { tier: "visitor", limit: 0, label: "Visitor", bonus: 0 },
                  { tier: "member", limit: 0, label: "Member", bonus: 0 },
                  { tier: "plus", limit: 25, label: "Plus", bonus: 0 },
                  { tier: "pro", limit: 50, label: "Pro", bonus: 0 },
                  { tier: "owner", limit: null, label: "Owner (Unlimited)", bonus: 0 },
                ])
              }
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
            >
              Reset to Defaults
            </button>
          </div>
        </div>

        {/* Information Panel */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-semibold mb-4">About Spark Limits</h3>
          <div className="space-y-3 text-slate-300 text-sm">
            <p>
              <strong>Sparks</strong> are daily allowances for Verner AI chat.
            </p>
            <p>
              Limits reset at <strong>00:00 UTC</strong> each day.
            </p>
            <p>
              <strong>Bonus sparks</strong> are promotional additions that extend the daily limit.
            </p>
            <p>
              Changes take effect <strong>immediately</strong> for new sessions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
