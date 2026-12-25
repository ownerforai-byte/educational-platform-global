"use client";

import { Plus } from "lucide-react";
import { GuestSignInNote } from "@/features/auth/components/guest-signin-note";
import { VerifyingStatus } from "@/features/auth/components/verifying-status";
import { useSession } from "@/features/auth/hooks/use-session";
import { CommunityBackLink } from "@/features/community/community-helpers";
import { PostComposer } from "@/features/community/post-composer";

/** Dedicated /ai/community/new surface — composer is not mounted on the feed. */
export function CommunityNewPost() {
  const { user, isLoading } = useSession();

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <VerifyingStatus label="Checking your access" />
      </div>
    );
  }

  if (!user) {
    return <GuestSignInNote variant="embedded" />;
  }

  return (
    <div className="mx-auto w-full max-w-[760px] space-y-5 px-4 py-6 sm:px-6">
      <header className="space-y-3">
        <CommunityBackLink href="/ai/community" label="Back to feed" />
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Plus className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0 space-y-1">
            <h1 className="font-display text-2xl font-bold tracking-tight">New post</h1>
            <p className="text-sm text-muted-foreground">
              Share a question, study note, or tag @community-bot for help.
            </p>
          </div>
        </div>
      </header>
      <PostComposer user={user} sessionLoading={isLoading} mode="create" redirectOnSuccess />
    </div>
  );
}
