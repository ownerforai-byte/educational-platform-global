import {
  Eye,
  GraduationCap,
  Rocket,
  Sparkles,
  Check,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ACCESS_TAGLINES, type AccessLevel } from "@/lib/core/access-level";

/**
 * Shared plan-card data + renderer.
 *
 * Used by BOTH the /plans comparison page and the public landing page's
 * "View Plan" section, so the two never drift apart. The landing renders
 * the cards stacked one over another (single column); /plans keeps the
 * responsive grid.
 */

export interface TierCard {
  id: AccessLevel;
  name: string;
  icon: LucideIcon;
  accent: string;
  chip: string;
  who: string;
  price: string;
  features: string[];
  cta: { label: string; href: string } | null;
}

export const TIER_CARDS: TierCard[] = [
  {
    id: "guest",
    name: "Free",
    icon: Eye,
    accent: "border-slate-500/30 bg-gradient-to-br from-slate-500/10 via-card to-card",
    chip: "bg-slate-500/15 text-slate-500",
    who: "Signed-out visitors",
    price: "Rs 0 — free forever",
    features: [
      "Free guest-home chat widget — a text box and a send button",
      "Verner AI explains concepts, solves examples, and guides you step by step",
      "Notes, labs, and Verner Studio open with a signed-in account",
    ],
    cta: { label: "Start exploring", href: "/home" },
  },
  {
    id: "member",
    name: "Member",
    icon: GraduationCap,
    accent: "border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-card to-card",
    chip: "bg-emerald-500/15 text-emerald-500",
    who: "Standard accounts",
    price: "Example: Rs 199 / month",
    features: [
      "Everything Free users see on Community",
      "Publish and comment on public study posts",
      "Community Chat — talk with everyone on the platform",
      "Read Community bot answers (Free users see a sign-in gate)",
      "Ask study questions publicly on the board",
    ],
    cta: { label: "Create an account", href: "/signup" },
  },
  {
    id: "plus",
    name: "Plus",
    icon: Sparkles,
    accent: "border-sky-500/30 bg-gradient-to-br from-sky-500/10 via-card to-card",
    chip: "bg-sky-500/15 text-sky-500",
    who: "Available plan",
    price: "Example: Rs 399 / month",
    features: [
      "Everything in Member, plus:",
      "Search the whole library",
      "Student Desk: profile, progress, credits wallet",
      "Class 11 core notes + formula sheets",
      "Practice basics (topic practice sets)",
      "Notice board",
      "Class 12 portal + all subject notes",
      "PYQ banks & past-paper practice",
      "Labs, videos, visuals, and the Diagram Hub",
      "Periodic Table — the 118-element suite with the CEE entrance hub",
      "Verner Study, Nepali, and Grammar chats",
      "Verner Studio (math, diagrams, deep-dive, quiz)",
      "Private Ask Verner channel",
    ],
    cta: null,
  },
  {
    id: "pro",
    name: "Pro",
    icon: Rocket,
    accent: "border-violet-500/30 bg-gradient-to-br from-violet-500/10 via-card to-card",
    chip: "bg-violet-500/15 text-violet-500",
    who: "Available plan",
    price: "Example: Rs 699 / month",
    features: [
      "Everything in Plus, plus:",
      "Study Journal — private entries, yours",
      "Worked Numericals hubs (Physics, Chemistry)",
      "CEE Medical Entrance track · Board exam suite",
      "Original periodic table — filters, blocks, and CEE (Plus can unlock it with the password)",
      "All indexes — every subject, every hub",
      "Derivations & Theorems (full proofs)",
      "PDF library · Graph bank · Science graph bank",
      "World Knowledge, General Knowledge, Loksewa",
      "Engineering (IOE) & Loksewa entrance tracks",
      "Verner AI chat — priority queue",
    ],
    cta: null,
  },
];


/** One plan card — identical markup on /plans and the landing page. */
export function TierCardView({ tier }: { tier: TierCard }) {
  const Icon = tier.icon;
  return (
    <Card className={`flex flex-col justify-between rounded-2xl ${tier.accent}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`rounded-xl p-2 ${tier.chip}`}>
              <Icon className="h-5 w-5" />
            </div>
            <CardTitle className="text-lg">{tier.name}</CardTitle>
          </div>
          <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${tier.chip}`}>
            {tier.id === "guest" ? "Free" : "Plan"}
          </span>
        </div>
        <CardDescription className="text-xs">
          {ACCESS_TAGLINES[tier.id]} · <span className="text-muted-foreground/80">{tier.who}</span>
        </CardDescription>
        <p className="mt-1 text-sm font-bold text-foreground">{tier.price}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <ul className="space-y-1.5">
          {tier.features.map((f) => (
            <li key={f} className="flex items-start gap-2 text-xs leading-relaxed">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
        {tier.cta ? (
          <Link
            href={tier.cta.href}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-elev-2 transition-all duration-200 hover:bg-primary/90 hover:shadow-elev-3 motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {tier.cta.label}
          </Link>
        ) : (
          <p className="rounded-full border border-border/60 bg-background/60 px-3 py-2 text-center text-[11px] text-muted-foreground">
            Available with a signed-in account.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * All plan cards.
 *
 * `stacked` renders one card per row (single column, one over another) —
 * the landing-page layout. Default keeps the /plans responsive grid.
 */
export function TierCards({ stacked = false }: { stacked?: boolean }) {
  return (
    <div className={stacked ? "mx-auto grid w-full max-w-3xl gap-5" : "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"}>
      {TIER_CARDS.map((tier) => (
        <TierCardView key={tier.id} tier={tier} />
      ))}
    </div>
  );
}
