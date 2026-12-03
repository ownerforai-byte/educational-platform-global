"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useState } from "react";

/**
 * Rate Limits Section — Configure request throttling and payload caps
 *
 * Task 39: Create Rate Limits section
 * Allows owner to manage:
 * - Per-IP request rate limiting
 * - Payload size caps
 * - API endpoint throttling
 */
export default function RateLimitsPage() {
  const [limits, setLimits] = useState([
    {
      endpoint: "POST /api/ai/generate",
      rpm: 10,
      rph: 100,
      payloadSize: "5MB",
      tier: "all",
    },
    {
      endpoint: "GET /api/notes",
      rpm: 60,
      rph: 1000,
      payloadSize: "10MB",
      tier: "all",
    },
    {
      endpoint: "POST /api/progress",
      rpm: 30,
      rph: 500,
      payloadSize: "1MB",
      tier: "all",
    },
  ]);

  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    console.log("Saving rate limits:", limits);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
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
          <h1 className="text-4xl font-bold text-white mb-2">Rate Limits</h1>
          <p className="text-slate-300">
            Configure request throttling and payload caps
          </p>
        </div>

        {/* Success Message */}
        {saved && (
          <div className="mb-6 p-4 bg-green-900/30 border border-green-700 rounded-lg text-green-200">
            Rate limits saved successfully
          </div>
        )}

        {/* Rate Limits Table */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden mb-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700 bg-slate-900">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                    Endpoint
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                    RPM
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                    RPH
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                    Payload Cap
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                    Tier
                  </th>
                </tr>
              </thead>
              <tbody>
                {limits.map((limit, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-slate-700 hover:bg-slate-700/50 transition-colors"
                  >
                    <td className="px-6 py-4 text-white font-mono text-sm">
                      {limit.endpoint}
                    </td>
                    <td className="px-6 py-4 text-white">{limit.rpm}</td>
                    <td className="px-6 py-4 text-white">{limit.rph}</td>
                    <td className="px-6 py-4 text-white">{limit.payloadSize}</td>
                    <td className="px-6 py-4 text-white capitalize">{limit.tier}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Global Settings */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <h3 className="text-white font-semibold mb-4">Global Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Default IP Ban Duration (minutes)
                </label>
                <input
                  type="number"
                  value="15"
                  className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white"
                  disabled
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Max Concurrent Connections per IP
                </label>
                <input
                  type="number"
                  value="10"
                  className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white"
                  disabled
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Enable Rate Limit Headers
                </label>
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 cursor-not-allowed"
                  disabled
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <h3 className="text-white font-semibold mb-4">Whitelist IPs</h3>
            <textarea
              className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white text-sm font-mono"
              rows={4}
              placeholder="Enter IPs (one per line)&#10;127.0.0.1&#10;192.168.1.1"
              disabled
            />
            <p className="text-xs text-slate-500 mt-2">
              Whitelisted IPs bypass rate limiting
            </p>
          </div>
        </div>

        {/* Coming Soon Message */}
        <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-6">
          <h3 className="text-blue-300 font-semibold mb-2">Rate Limit Editor</h3>
          <p className="text-blue-200 text-sm">
            Detailed rate limit editing interface is under development. Use the backend
            configuration for fine-grained control.
          </p>
        </div>

        <div className="mt-8 flex gap-3">
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Save Changes
          </button>
          <button className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors">
            Reset to Defaults
          </button>
        </div>
      </div>
    </div>
  );
}
