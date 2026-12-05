import Link from "next/link";
export function PlansGuidance() {
  return <section aria-labelledby="plans-guidance" className="relative overflow-hidden rounded-2xl border border-border/70 bg-card p-6 shadow-elev-2 sm:p-8">
    <span aria-hidden="true" className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent" />
    <h2 id="plans-guidance" className="text-xl font-bold tracking-tight">Before you start</h2>
    <div className="mt-5 grid gap-5 text-sm leading-7 text-muted-foreground md:grid-cols-3">
      <div className="rounded-xl border border-border/60 bg-muted/30 p-4"><h3 className="font-semibold text-foreground">Account access</h3><p className="mt-2">Create your account and sign in to open your study home.</p></div>
      <div className="rounded-xl border border-border/60 bg-muted/30 p-4"><h3 className="font-semibold text-foreground">Sparks are not a plan</h3><p className="mt-2">AI sparks and content sparks serve different purposes. Read the current balance and unlock prompt before proceeding.</p></div>
      <div className="rounded-xl border border-border/60 bg-muted/30 p-4"><h3 className="font-semibold text-foreground">Check current conditions</h3><p className="mt-2">Use the current plan and your account balance for availability. No price or automatic upgrade is promised by this explanation.</p></div>
    </div>
    <div className="mt-6 divide-y divide-border/70 border-t border-border/70">
      {[
        [
          "How does an account get access?",
          "Create your account and sign in to open your study home.",
        ],
        [
          "How do I request Plus or Pro?",
          "Create your account and sign in to open your study home.",
        ],
        [
          "Does access guarantee an exam result?",
          "No. Resources support learning and practice. They do not guarantee marks, admission, or a particular examination outcome.",
        ],
        [
          "Where are payment and privacy conditions?",
          "Read Purchases, Terms, and Privacy in the footer before making a payment or sharing information. Never send card details, passwords, or one-time codes in a support request.",
        ],
        [
          "Community vs Veer chat?",
          "Community and Community Chat are open to everyone. Signed-in members read Community bot answers on posts. Veer Study/Nepali/Grammar chats and private Ask open at Plus.",
        ],
      ].map(([question, answer]) => <details key={question} className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-2 py-1.5 font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"><span>{question}</span><span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border/70 text-muted-foreground transition-transform duration-200 group-open:rotate-45">+</span></summary><p className="mt-2 max-w-3xl px-2 text-sm leading-7 text-muted-foreground">{answer}</p></details>)}
    </div>
    <Link href="/contact" className="mt-5 inline-flex min-h-12 items-center gap-1.5 rounded-full border border-border bg-card px-5 py-3 font-semibold text-primary shadow-elev-1 transition-all duration-200 hover:border-primary/40 hover:shadow-elev-3 motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">Questions? Get in touch →</Link>
  </section>;
}