import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Users, Check, ArrowRight, Mail } from "lucide-react";

export const metadata: Metadata = {
  title: "Schools & Institutions",
  description: "Bulk access for schools and colleges. Enquire about institutional plans.",
};

const FEATURES = [
  {
    icon: Users,
    title: "Managed student accounts",
    description: "Bulk-provision accounts for every student in a class or batch — no individual sign-up required.",
  },
  {
    icon: Building2,
    title: "Class dashboards",
    description: "See class-wide progress, quiz scores, and completion rates across all enrolled students.",
  },
  {
    icon: Check,
    title: "Content assignments",
    description: "Assign specific topics, units, or PYQ sets to a class and track completion.",
  },
  {
    icon: Check,
    title: "Tier-based access",
    description: "Choose Plus or Pro tier for your institution — every student gets the same access level.",
  },
];

export default function SchoolPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-10 px-4 py-12 sm:px-6">
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary shadow-elev-1">
          <Building2 className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          Schools &amp; Institutions
        </h1>
        <p className="mt-2 text-muted-foreground">
          Institutional plans for schools and colleges — managed accounts, class
          dashboards and bulk access for NEB Class 11 and 12 students.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="rounded-2xl border border-border/70 bg-card p-5 shadow-elev-2 transition-colors hover:border-primary/25"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
              <f.icon className="h-5 w-5" />
            </div>
            <h2 className="mt-3 font-semibold text-foreground">{f.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{f.description}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-primary/30 bg-primary/5 p-6 text-center shadow-elev-1 sm:p-8">
        <h2 className="text-lg font-semibold text-foreground">
          Enquire about institutional access
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-muted-foreground">
          Tell us your school name, the number of students, and the class levels
          (Class 11, 12, or both). We&apos;ll get back to you with a plan and
          pricing.
        </p>
        <Link
          href="/contact"
          className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/30 motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Mail className="h-4 w-4" />
          Leave a message to this email; ravikisan1814@gmail.com
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          Already have a school code?
        </p>
        <Link
          href="/school/demo"
          className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Access your school dashboard
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
