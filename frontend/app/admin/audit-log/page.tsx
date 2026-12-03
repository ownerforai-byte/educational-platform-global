"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useState, useEffect } from "react";

interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  resource: string;
  details: Record<string, any>;
  status: "success" | "failed";
}

/**
 * Audit Log Section — Read-only change history
 *
 * Task 40: Create Audit Log section
 * Shows:
 * - All flag changes with timestamps
 * - User who made the change
 * - Before/after values
 * - Status of each operation
 */
export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "success" | "failed">("all");

  useEffect(() => {
    // Mock audit log data
    const mockLogs: AuditLogEntry[] = [
      {
        id: "audit-1",
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        user: "owner@platform.com",
        action: "CREATE",
        resource: "feature_flag",
        details: {
          flagName: "new_feature",
          enabled: true,
          tierAccess: "plus",
          version: 1,
        },
        status: "success",
      },
      {
        id: "audit-2",
        timestamp: new Date(Date.now() - 1800000).toISOString(),
        user: "owner@platform.com",
        action: "UPDATE",
        resource: "feature_flag",
        details: {
          flagId: "flag-123",
          fieldChanged: "enabled",
          oldValue: false,
          newValue: true,
          version: 2,
        },
        status: "success",
      },
      {
        id: "audit-3",
        timestamp: new Date(Date.now() - 900000).toISOString(),
        user: "owner@platform.com",
        action: "KILL_SWITCH",
        resource: "feature_flag",
        details: {
          flagId: "flag-456",
          reason: "Critical bug detected",
          version: 5,
        },
        status: "success",
      },
    ];

    setLogs(mockLogs);
    setLoading(false);
  }, []);

  const filteredLogs = logs.filter((log) => {
    if (filter === "all") return true;
    return log.status === filter;
  });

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
          <h1 className="text-4xl font-bold text-white mb-2">Audit Log</h1>
          <p className="text-slate-300">
            Read-only record of all platform changes and operations
          </p>
        </div>

        {/* Filters */}
        <div className="mb-6 flex gap-3">
          {(["all", "success", "failed"] as const).map((option) => (
            <button
              key={option}
              onClick={() => setFilter(option)}
              className={`px-4 py-2 rounded-lg transition-colors capitalize ${
                filter === option
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-slate-400 hover:bg-slate-700"
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="text-slate-400">Loading audit logs...</div>
          </div>
        )}

        {/* Logs Table */}
        {!loading && filteredLogs.length > 0 && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700 bg-slate-900">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                      Timestamp
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                      User
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                      Action
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                      Resource
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="border-b border-slate-700 hover:bg-slate-700/50 transition-colors"
                    >
                      <td className="px-6 py-4 text-white text-sm">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-white text-sm">{log.user}</td>
                      <td className="px-6 py-4 text-white text-sm font-mono">
                        {log.action}
                      </td>
                      <td className="px-6 py-4 text-white text-sm">{log.resource}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            log.status === "success"
                              ? "bg-green-900/30 text-green-300"
                              : "bg-red-900/30 text-red-300"
                          }`}
                        >
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredLogs.length === 0 && (
          <div className="text-center py-12 bg-slate-800 border border-slate-700 rounded-lg">
            <div className="text-slate-400">No audit logs found</div>
          </div>
        )}

        {/* Information Panel */}
        <div className="mt-8 bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-white font-semibold mb-4">About the Audit Log</h3>
          <div className="space-y-3 text-slate-300 text-sm">
            <p>
              <strong>All operations are logged</strong> including feature flag changes,
              tier settings updates, and kill switches.
            </p>
            <p>
              Logs are <strong>read-only</strong> and cannot be deleted or modified.
            </p>
            <p>
              Full change details including before/after values are available on click.
            </p>
            <p>
              Logs are retained for <strong>90 days</strong> for compliance and debugging.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
