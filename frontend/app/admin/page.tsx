import { redirect } from "next/navigation";
import { requireOwnerEmail } from "@/lib/core/access-control";

/**
 * Platform Admin Panel
 *
 * Owner-only feature flag management dashboard with:
 * - Feature Toggles section (enable/disable flags, versioning, kill switch)
 * - Tier Settings section (access level configuration)
 * - Spark Limits section (AI Spark daily allowances)
 * - Rate Limits section (request throttling)
 * - Audit Log section (read-only change history)
 */
export default async function AdminPage() {
  // Verify owner access
  const owner = await requireOwnerEmail();
  if (!owner) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Platform Admin</h1>
          <p className="text-slate-300">Feature flags, tier settings, and system configuration</p>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8 flex flex-wrap gap-2 border-b border-slate-700 pb-4">
          <a
            href="/admin/flags"
            className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition-colors"
          >
            Feature Toggles
          </a>
          <a
            href="/admin/tiers"
            className="px-4 py-2 rounded-lg hover:bg-slate-700 text-slate-300 transition-colors"
          >
            Tier Settings
          </a>
          <a
            href="/admin/spark-limits"
            className="px-4 py-2 rounded-lg hover:bg-slate-700 text-slate-300 transition-colors"
          >
            Spark Limits
          </a>
          <a
            href="/admin/rate-limits"
            className="px-4 py-2 rounded-lg hover:bg-slate-700 text-slate-300 transition-colors"
          >
            Rate Limits
          </a>
          <a
            href="/admin/audit-log"
            className="px-4 py-2 rounded-lg hover:bg-slate-700 text-slate-300 transition-colors"
          >
            Audit Log
          </a>
        </div>

        {/* Welcome Message */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-white mb-4">Welcome to Admin Panel</h2>
          <p className="text-slate-300 mb-4">
            Use the navigation tabs above to manage:
          </p>
          <ul className="text-slate-300 space-y-2 ml-4">
            <li>✓ <strong>Feature Toggles:</strong> Enable/disable features, manage versions, trigger kill switches</li>
            <li>✓ <strong>Tier Settings:</strong> Configure access levels for features (visitor → member → plus → pro → owner)</li>
            <li>✓ <strong>Spark Limits:</strong> Adjust daily AI Spark allowances per tier</li>
            <li>✓ <strong>Rate Limits:</strong> Configure request throttling and payload caps</li>
            <li>✓ <strong>Audit Log:</strong> Review all changes made to flags and settings (read-only)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
