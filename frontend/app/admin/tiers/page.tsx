"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";

/**
 * Tier Settings Section — Configure access levels for features
 *
 * Task 37: Create Tier Settings section
 * Allows owner to manage:
 * - Feature access per tier (visitor → member → plus → pro → owner)
 * - Tier-specific feature capabilities
 * - Feature rollout to tiers
 */
export default function TierSettingsPage() {
  const tiers = [
    {
      name: "Visitor",
      level: "visitor",
      description: "Home chat widget only",
      features: ["Public home chat"],
    },
    {
      name: "Member",
      level: "member",
      description: "Any signed-in account",
      features: ["Community chat", "Bot answers"],
    },
    {
      name: "Plus",
      level: "plus",
      description: "Search, notes, labs, 25 Veer sparks/day",
      features: ["Search", "Class notes", "Labs", "Veer studio"],
    },
    {
      name: "Pro",
      level: "pro",
      description: "All indexes, 50 Veer sparks/day",
      features: ["Journal", "Board exams", "Graph banks", "Loksewa"],
    },
    {
      name: "Owner",
      level: "owner",
      description: "Everything + console",
      features: ["All features", "Owner console", "Unlimited Veer"],
    },
  ];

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
          <h1 className="text-4xl font-bold text-white mb-2">Tier Settings</h1>
          <p className="text-slate-300">
            Configure access levels and features per tier
          </p>
        </div>

        {/* Coming Soon Message */}
        <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-6 mb-8">
          <h2 className="text-lg font-semibold text-blue-300 mb-2">Coming Soon</h2>
          <p className="text-blue-200">
            Tier settings interface is under development. For now, tier configuration
            is managed via backend settings and the owner console.
          </p>
        </div>

        {/* Current Tier Configuration */}
        <div className="grid gap-4">
          {tiers.map((tier) => (
            <div
              key={tier.level}
              className="bg-slate-800 border border-slate-700 rounded-lg p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">
                    {tier.name}
                  </h3>
                  <p className="text-slate-400">{tier.description}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-sm bg-slate-700 text-slate-300">
                  {tier.level}
                </span>
              </div>

              <div className="mb-4">
                <div className="text-sm text-slate-500 mb-2">Features:</div>
                <div className="flex flex-wrap gap-2">
                  {tier.features.map((feature) => (
                    <span
                      key={feature}
                      className="px-3 py-1 rounded-full text-sm bg-slate-700 text-slate-300"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Future Features Notice */}
        <div className="mt-8 p-6 bg-slate-800 border border-slate-700 rounded-lg">
          <h3 className="text-white font-semibold mb-2">Planned Features</h3>
          <ul className="text-slate-300 space-y-2">
            <li>✓ Per-tier feature toggle controls</li>
            <li>✓ Feature rollout scheduling (gradual adoption)</li>
            <li>✓ A/B testing interface</li>
            <li>✓ Tier capability matrix editor</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
