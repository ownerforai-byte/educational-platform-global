import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check, Minus } from "lucide-react";
import { SECTIONS } from "@/lib/sections";
import {
  ACCESS_LEVELS,
  ACCESS_LABELS,
  ACCESS_RANK,
  type AccessLevel,
} from "@/lib/core/access-level";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Everything the platform offers — tier by tier. See what Member, Plus, Pro and Owner unlock.",
};

/** A feature is available at tier T and above (rank 0 = lowest). */
function isAvailable(sectionTier: AccessLevel, checkTier: AccessLevel): boolean {
  return ACCESS_RANK[sectionTier] <= ACCESS_RANK[checkTier];
}

export default function FeaturesPage() {
  const tiers = ACCESS_LEVELS as readonly AccessLevel[];

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <h1 className="prose-fluid-h2 tracking-tight">Features</h1>
        <p className="prose-fluid-body mt-2 text-muted-foreground">
          A full feature grid showing exactly what each tier unlocks — from free
          flashcards to full entrance prep.
        </p>
      </div>

      {/* Tier comparison table */}
      <div className="overflow-x-auto rounded-2xl border border-border/70 bg-card shadow-elev-2">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="px-4 py-3.5 text-left text-[13px] font-semibold text-foreground">
                Feature
              </th>
              {tiers.map((t) => (
                <th
                  key={t}
                  className="px-4 py-3.5 text-center text-[13px] font-semibold text-foreground"
                >
                  {ACCESS_LABELS[t]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SECTIONS.map((s) => (
              <tr
                key={s.id}
                className="border-b border-border/40 transition-colors last:border-0 hover:bg-muted/30"
              >
                <td className="px-4 py-2.5">
                  <p className="font-medium text-foreground">{s.title}</p>
                  <p className="text-xs text-muted-foreground">{s.description}</p>
                </td>
                {tiers.map((t) => (
                  <td key={t} className="px-4 py-2.5 text-center">
                    {isAvailable(s.minTier, t) ? (
                      <Check className="mx-auto h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Minus className="mx-auto h-4 w-4 text-muted-foreground/40" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/plans"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/30 motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          See plan pricing
        </Link>
        <Link
          href="/home"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-6 py-2.5 text-sm font-semibold text-foreground shadow-elev-1 transition-all duration-200 hover:border-primary/40 hover:text-primary hover:shadow-elev-3 motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
