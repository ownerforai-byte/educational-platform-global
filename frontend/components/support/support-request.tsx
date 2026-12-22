"use client";

import { useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api-client";
import { useSession } from "@/features/auth/hooks/use-session";

export function SupportRequest({ kind, floating = false }: { kind: "account_deletion" | "ai_report" | "feedback"; floating?: boolean }) {
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState("Content correction");
  const [rating, setRating] = useState("");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const { user, isLoading } = useSession();
  const deletion = kind === "account_deletion";
  const feedback = kind === "feedback";
  // Guests may send too; their typed email is the reply address.
  const replyEmail = user?.email ?? email.trim();
  const canSend = !isLoading && replyEmail.length > 0;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) return;
    setPending(true); setStatus(""); setError("");
    try {
      const result = await apiFetch<{ message: string }>("/api/user/support-requests", {
        method: "POST",
        body: JSON.stringify({
          kind,
          message,
          ...(user ? {} : { email: replyEmail }),
          ...(feedback && rating ? { category, rating: Number(rating) } : feedback ? { category } : {}),
        }),
      });
      setStatus(result.message); setMessage(""); setRating("");
    } catch {
      setError("Your request was not confirmed. Retry, or email ravikisan1814@gmail.com.");
    } finally { setPending(false); }
  }
  return (
    <details className={floating
      ? "fixed bottom-24 right-4 z-[100] w-[calc(100vw-2rem)] max-w-sm rounded-xl border border-border bg-card text-sm shadow-xl"
      : "my-4 rounded-xl border border-border bg-card p-4 text-sm"}>
      <summary className={floating ? "cursor-pointer list-none p-3 font-semibold" : "cursor-pointer font-semibold"}>
        {feedback ? "Send feedback" : deletion ? "Request account deletion" : "Report AI content"}
      </summary>
      <form onSubmit={submit} className={floating
        ? "absolute bottom-full right-0 mb-2 max-h-[70vh] w-full space-y-3 overflow-y-auto rounded-xl border border-border bg-card p-4 text-sm shadow-xl"
        : "mt-3 space-y-3"}>
        <p>{feedback
          ? "Tell us what to fix or improve. This form emails your message to the platform owner; no response time is guaranteed."
          : deletion
            ? "Request deletion of your account and associated data. Support will verify your identity before deletion; submitting this form does not immediately delete data."
            : "Paste the offensive or unsafe AI answer and describe the problem. Support uses reports to review content and improve filtering."}</p>
        {isLoading
          ? <p>Checking sign-in status…</p>
          : user
            ? <p>Your account ID, email and this message are sent to support. Include only information needed to handle your request.</p>
            : <label className="block">Email (for the reply)
                <input type="email" required maxLength={200} value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" className="mt-1 block w-full rounded border border-border bg-background p-2" />
              </label>}
        {feedback && (
          <div className="flex flex-wrap gap-3">
            <label className="block flex-1 min-w-40">Category
              <select value={category} onChange={event => setCategory(event.target.value)} className="mt-1 block w-full rounded border border-border bg-background p-2">
                {["Content correction", "Suggest a topic", "Bug report", "Feature request", "Other"].map(c => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="block">Rating (optional)
              <select value={rating} onChange={event => setRating(event.target.value)} className="mt-1 block rounded border border-border bg-background p-2">
                <option value="">No rating</option>
                {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{"★".repeat(n)} ({n}/5)</option>)}
              </select>
            </label>
          </div>
        )}
        <label className="block">{feedback ? "Your feedback" : deletion ? "Deletion request details" : "AI content and reason"}
          <textarea required minLength={10} maxLength={4000} value={message} onChange={event => setMessage(event.target.value)} className="mt-1 block min-h-24 w-full rounded border border-border bg-background p-2" />
        </label>
        {deletion && <label className="flex items-center gap-3 p-3 rounded border border-transparent hover:border-border hover:bg-muted/50 cursor-pointer transition-colors"><input type="checkbox" required className="w-5 h-5 cursor-pointer accent-primary" />I want support to delete my account and associated data after verification.</label>}
        <button type="submit" disabled={pending || !canSend} className="min-h-12 rounded bg-primary px-4 py-3 font-medium text-primary-foreground disabled:opacity-50">{pending ? "Sending…" : feedback ? "Send feedback" : "Send request"}</button>
        {status && <p role="status">{status}</p>}
        {error && <p role="alert">{error}</p>}
      </form>
    </details>
  );
}
