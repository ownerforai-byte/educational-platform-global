"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api-client";
import { useSession } from "@/features/auth/hooks/use-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/**
 * Contact form on the public /contact page.
 *
 * It submits to the real support intake (`POST /api/user/support-requests`,
 * kind "feedback"), which emails the owner and keeps a durable queue copy — so
 * the button never pretends to send. Identity comes from the verified session
 * (the API ignores anything the browser claims), so the form asks for sign-in
 * instead of collecting a Name/Email that would not be trustworthy.
 * The Name and Email inputs mirror the familiar layout; Email is prefilled and
 * read-only from the account, and Name is passed as the feedback category.
 */
export function ContactForm() {
  const { user, isLoading } = useSession();
  const [name, setName] = useState("");
  const [emailDraft, setEmailDraft] = useState("");
  // The signed-in account email wins; the input is editable only when signed out.
  const email = user?.email ?? emailDraft;
  const [message, setMessage] = useState("");
  const [terms, setTerms] = useState(false);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading || !user || !terms) return;
    setPending(true);
    setStatus("");
    setError("");
    try {
      const result = await apiFetch<{ message: string }>("/api/user/support-requests", {
        method: "POST",
        body: JSON.stringify({
          kind: "feedback",
          message,
          category: name.trim() ? `Contact form · ${name.trim()}` : "Contact form",
        }),
      });
      setStatus(result.message);
      setMessage("");
      setTerms(false);
    } catch {
      setError("Your message was not confirmed. Retry, sign in if needed, or email ravikisan1814@gmail.com.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="mx-auto w-full max-w-xl space-y-5 rounded-2xl border border-border/70 bg-card/90 p-6 shadow-elev-2 md:p-8"
    >
      <div className="space-y-2">
        <Label htmlFor="contact-name">Name</Label>
        <Input
          id="contact-name"
          name="name"
          autoComplete="name"
          placeholder="Your name"
          required
          maxLength={80}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-email">Email</Label>
        <Input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          readOnly={Boolean(user?.email)}
          value={email}
          onChange={(event) => setEmailDraft(event.target.value)}
        />
        {user?.email ? (
          <p className="text-xs text-muted-foreground">Your signed-in account email is used; the reply goes there.</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          name="message"
          placeholder="Tell us how we can help"
          required
          minLength={10}
          maxLength={4000}
          className="min-h-32"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </div>

      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          required
          checked={terms}
          onChange={(event) => setTerms(event.target.checked)}
          className="mt-0.5 h-4 w-4 accent-primary"
        />
        <span>
          I agree to the{" "}
          <Link href="/legal/terms" className="underline underline-offset-2 hover:text-primary">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/legal/privacy" className="underline underline-offset-2 hover:text-primary">
            Privacy Policy
          </Link>
          , and understand my message and account ID are shared with support.
        </span>
      </label>

      {!isLoading && !user ? (
        <p className="text-sm text-muted-foreground">
          <Link href="/login" className="underline underline-offset-2 hover:text-primary">
            Sign in
          </Link>{" "}
          to send a message, or email ravikisan1814@gmail.com directly.
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={pending || isLoading || !user || !terms}>
        {pending ? "Sending…" : "Send message"}
      </Button>

      {status ? (
        <p role="status" className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm">
          {status}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm">
          {error}
        </p>
      ) : null}
    </form>
  );
}
