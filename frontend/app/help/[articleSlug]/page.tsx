import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Search, BookOpen, Mail } from "lucide-react";

const HELP_ARTICLES: Record<string, { title: string; sections: { heading: string; body: string }[] }> = {
  "account-approval": {
    title: "Account Access",
    sections: [
      {
        heading: "How account access works",
        body: "Create your account and sign in to open your study home. Your current plan determines which study sections are available.",
      },
      {
        heading: "Signing in",
        body: "Use the same account every time. If a page does not open, sign out and sign back in, then check the section's access message.",
      },
      {
        heading: "Using the site as a guest",
        body: "Public information pages and the visitor chat are available without signing in. Create an account when you are ready to open your study home.",
      },
    ],
  },
  "ai-sparks": {
    title: "AI Sparks & Daily Limits",
    sections: [
      {
        heading: "What are AI sparks?",
        body: "AI sparks are the daily message budget for Verner AI chat. Each tier gets a different daily allowance: Members get 13 messages per day, Plus gets more, and Pro gets the highest allowance.",
      },
      {
        heading: "When do sparks reset?",
        body: "The spark pool resets every 24 hours at midnight Nepal Standard Time. Unused sparks do not carry over.",
      },
      {
        heading: "Running out of sparks",
        body: "If you use all your daily sparks, you can wait for the reset or use the credits wallet for additional messages. Credits are separate from sparks and do not expire daily.",
      },
    ],
  },
  "content-unlocks": {
    title: "Content Unlocks & Tiers",
    sections: [
      {
        heading: "How content access works",
        body: "Guest content is free. Each plan opens a different set of sections, including AI Studio, 3D labs, mock exams, and analytics.",
      },
      {
        heading: "Account access",
        body: "Sign in with the account whose plan you want to use. Check Plans to compare the sections included in Member, Plus and Pro.",
      },
      {
        heading: "Upgrading your tier",
        body: "Visit the Plans page to compare what each plan includes.",
      },
    ],
  },
  "troubleshooting": {
    title: "Troubleshooting",
    sections: [
      {
        heading: "Page not loading",
        body: "If a page is blank or stuck on a spinner, try refreshing. The backend may be spinning up from a cold start — wait 10–15 seconds and retry.",
      },
      {
        heading: "401 Unauthorized",
        body: "If you see 'Unauthorized' on a page you should have access to, your session may have expired. Sign out and sign back in. If the problem persists, leave a message to this email; ravikisan1814@gmail.com.",
      },
      {
        heading: "Content looks wrong",
        body: "If a note has an error, a broken link, or an outdated fact, report it via the Feedback page or the Contact page. Include the exact URL and the sentence that needs correction.",
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ articleSlug: string }>;
}): Promise<Metadata> {
  const { articleSlug } = await params;
  const title = HELP_ARTICLES[articleSlug]?.title ?? articleSlug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return { title, description: `Help article: ${title}.` };
}

export default async function HelpArticlePage({
  params,
}: {
  params: Promise<{ articleSlug: string }>;
}) {
  const { articleSlug } = await params;
  const article = HELP_ARTICLES[articleSlug];

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6">
      {article ? (
        <>
          <div>
            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{article.title}</h1>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Help Center article</p>
          </div>
          <div className="space-y-6">
            {article.sections.map((s, i) => (
              <section key={i}>
                <h2 className="text-lg font-bold tracking-tight text-foreground">{s.heading}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {s.body}
                </p>
              </section>
            ))}
          </div>
        </>
      ) : (
        <>
          <div>
            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Article not found</h1>
            <p className="mt-2 text-muted-foreground">
              We couldn&apos;t find a help article with that title. Try searching
              the Help Center instead.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              href="/help"
              className="flex min-h-24 items-center gap-3 rounded-2xl border border-border/70 bg-card p-5 shadow-elev-2 transition-colors hover:border-primary/25 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Search className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">Search Help Center</p>
                <p className="text-sm text-muted-foreground">Browse all articles</p>
              </div>
            </Link>
            <Link
              href="/contact"
              className="flex min-h-24 items-center gap-3 rounded-2xl border border-border/70 bg-card p-5 shadow-elev-2 transition-colors hover:border-primary/25 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Mail className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">Leave a message to this email; ravikisan1814@gmail.com</p>
                <p className="text-sm text-muted-foreground">Get a direct answer</p>
              </div>
            </Link>
          </div>
        </>
      )}

      <Link
        href="/help"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Help Center
      </Link>
    </div>
  );
}
