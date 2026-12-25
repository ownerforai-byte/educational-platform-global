"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  Loader2,
  Lock,
  LogIn,
  Search,
  UserPlus,
  X,
} from "lucide-react";
import {
  COMMUNITY_CATEGORIES,
  COMMUNITY_POST_KINDS,
  type CommunityFeedFilter,
  type CommunityPostKind,
  type FeedPost,
} from "@/lib/api/community-feed";
import { getSubjectVisual } from "@/lib/ui/subject-visuals";
import {
  chipBtn,
  inputClass,
  primaryCta,
  surfaceCardFlat,
} from "@/features/community/community-ui";
import {
  CommunityBackLink,
  CommunityLoading,
  FeedEmpty,
} from "@/features/community/community-helpers";
import { FeedPostRow, type FeedPostRowThreadProps } from "@/features/community/feed-post-row";
import type { SignInAction } from "@/features/community/sign-in-overlay";
import { cn } from "@/lib/utils";

export interface CommunityFeedProps {
  mode: "feed" | "saved" | "trending" | "mine";
  appliedQuery: string;
  category: string;
  postKind: CommunityPostKind | "";
  filter: CommunityFeedFilter;
  posts: FeedPost[];
  queuedNewCount: number;
  cursor: number | null;
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  viewerId?: string | null;
  canModerate: boolean;
  aiReplyBusyIds: ReadonlySet<string>;
  isSaved: (postId: string) => boolean;
  onApplySearch: (nextQuery: string) => void;
  onSelectCategory: (nextCategory: string) => void;
  onSelectPostKind: (nextKind: CommunityPostKind | "") => void;
  onSelectFilter: (nextFilter: CommunityFeedFilter) => void;
  onClearAllFilters: () => void;
  onRevealQueuedPosts: () => void;
  onLoadMore: () => void;
  onLike: (item: FeedPost) => void;
  onRepost?: (item: FeedPost) => void;
  onQuotePost?: (item: FeedPost) => void;
  onToggleSave: (postId: string) => void;
  threadPropsForPost: (postId: string) => FeedPostRowThreadProps;
  onDelete: (postId: string) => void;
  onAssistantReply: (item: FeedPost) => void;
  onPrefetchPost: (postId: string) => void;
  /** Opens the sign-in overlay ("Sign in to like/comment/…") for guests. */
  onRequireSignIn?: (action: SignInAction) => void;
}

export function CommunityFeed({
  mode,
  appliedQuery,
  category,
  postKind,
  filter,
  posts,
  queuedNewCount,
  cursor,
  loading,
  loadingMore,
  error,
  viewerId,
  canModerate,
  aiReplyBusyIds,
  isSaved,
  onApplySearch,
  onSelectCategory,
  onSelectPostKind,
  onSelectFilter,
  onClearAllFilters,
  onRevealQueuedPosts,
  onLoadMore,
  onLike,
  onRepost,
  onQuotePost,
  onToggleSave,
  threadPropsForPost,
  onDelete,
  onAssistantReply,
  onPrefetchPost,
  onRequireSignIn,
}: CommunityFeedProps) {
  // Local input state keeps search keystrokes completely isolated from feed rows.
  const [searchInput, setSearchInput] = useState(appliedQuery);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    setSearchInput(appliedQuery);
  }, [appliedQuery]);

  useEffect(() => {
    return () => {
      if (debounceRef.current !== null) window.clearTimeout(debounceRef.current);
    };
  }, []);

  function handleSearchInputChange(next: string) {
    setSearchInput(next);
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      onApplySearch(next.trim());
    }, 260);
  }

  function flushSearchSubmit() {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    onApplySearch(searchInput.trim());
  }

  const isSignedIn = Boolean(viewerId);
  const guestFilterLocked = !isSignedIn && filter !== "latest";
  const hasActiveFilter = Boolean(
    appliedQuery.trim() || (isSignedIn && (category || postKind)) || filter !== "latest",
  );
  const heading =
    mode === "mine" ? "My posts" : mode === "saved" ? "Saved posts" : "Community";
  const guestFilterCopy: Record<
    Exclude<CommunityFeedFilter, "latest">,
    { title: string; description: string }
  > = {
    unanswered: {
      title: "Sign in to view unanswered posts",
      description: "Sign in to browse open questions and help other learners.",
    },
    following: {
      title: "Sign in to view following",
      description: "Sign in to see posts from classmates and educators you follow.",
    },
    solved: {
      title: "Sign in to view solved posts",
      description: "Sign in to browse questions with accepted answers.",
    },
  };

  return (
    <div className="min-w-0 flex-1 space-y-2">
      <header className="space-y-1.5 rounded-xl border border-border bg-card p-2.5">
        {mode === "mine" || mode === "saved" ? (
          <div className="flex items-center justify-between gap-2 pb-0.5">
            <CommunityBackLink href="/ai/community" label="Back to feed" />
            <span className="text-xs font-bold text-foreground">{heading}</span>
          </div>
        ) : null}

        {/* Compact search bar */}
        {isSignedIn || filter === "latest" ? (
          <form
            className="flex items-center gap-1.5"
            onSubmit={(event) => {
              event.preventDefault();
              flushSearchSubmit();
            }}
          >
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                value={searchInput}
                onChange={(event) => handleSearchInputChange(event.target.value)}
                placeholder="Search posts..."
                aria-label="Search posts"
                className={cn(inputClass, "h-8 min-h-0 rounded-full py-1 pl-8 pr-7 text-xs")}
              />
              {searchInput ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current);
                    onApplySearch("");
                  }}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="h-3 w-3" aria-hidden />
                </button>
              ) : null}
            </div>
          </form>
        ) : null}

        {/* Full-width 4-way segmented control — never overflows on narrow screens */}
        <div
          role="group"
          aria-label="Filter posts"
          className="grid w-full grid-cols-4 gap-0.5 rounded-lg border border-border/80 bg-muted/40 p-0.5"
        >
          {(
            [
              { id: "latest", label: "Latest" },
              { id: "unanswered", label: "Unanswered" },
              { id: "following", label: "Following" },
              { id: "solved", label: "Solved" },
            ] as const
          ).map((tab) => {
            const activeTab = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectFilter(tab.id)}
                aria-pressed={activeTab}
                className={cn(
                  "h-7 truncate rounded-md px-1 text-[11px] font-semibold transition-colors",
                  activeTab
                    ? "bg-[#0B6B8A] text-white shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Single-line horizontally scrollable type chips — signed-in only */}
        {isSignedIn ? (
          <div
            className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label="Browse by content type"
          >
            <button
              type="button"
              className={cn(
                chipBtn,
                "h-6 min-h-0 shrink-0 whitespace-nowrap px-2.5 py-0 text-[11px]",
                !postKind && "border-[#0B6B8A] bg-[#0B6B8A]/10 text-[#0B6B8A]",
              )}
              onClick={() => onSelectPostKind("")}
            >
              All types
            </button>
            {COMMUNITY_POST_KINDS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={cn(
                  chipBtn,
                  "h-6 min-h-0 shrink-0 whitespace-nowrap px-2.5 py-0 text-[11px]",
                  postKind === item.id && "border-[#0B6B8A] bg-[#0B6B8A]/10 text-[#0B6B8A]",
                )}
                onClick={() => onSelectPostKind(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}

        {/* Single-line horizontally scrollable category chips — signed-in only */}
        {isSignedIn ? (
          <div
            className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label="Browse by category"
          >
            <button
              type="button"
              className={cn(
                chipBtn,
                "h-6 min-h-0 shrink-0 whitespace-nowrap px-2.5 py-0 text-[11px]",
                !category && "border-[#0B6B8A] bg-[#0B6B8A]/10 text-[#0B6B8A]",
              )}
              onClick={() => onSelectCategory("")}
            >
              All
            </button>

            {COMMUNITY_CATEGORIES.map((item) => {
              const visual = item.id !== "general" ? getSubjectVisual(item.id) : null;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={cn(
                    chipBtn,
                    "h-6 min-h-0 shrink-0 whitespace-nowrap px-2.5 py-0 text-[11px]",
                    category === item.id && "border-[#0B6B8A] bg-[#0B6B8A]/10 text-[#0B6B8A]",
                  )}
                  onClick={() => onSelectCategory(item.id)}
                >
                  {visual ? <span aria-hidden>{visual.glyph}</span> : null}
                  {item.label}
                </button>
              );
            })}
          </div>
        ) : null}
      </header>

      {guestFilterLocked ? (
        <div
          data-testid="community-filter-signin"
          className={cn(
            surfaceCardFlat,
            "flex flex-col items-center gap-3 px-5 py-8 text-center",
          )}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B6B8A]/10 text-[#0B6B8A]">
            <Lock className="h-5 w-5" aria-hidden />
          </span>
          <div className="space-y-1">
            <h2 className="text-base font-bold tracking-tight text-foreground">
              {guestFilterCopy[filter].title}
            </h2>
            <p className="mx-auto max-w-sm text-sm text-muted-foreground">
              {guestFilterCopy[filter].description}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <Link href="/login" className={cn(primaryCta, "min-h-11 px-5 py-2")}>
              <LogIn className="h-4 w-4" aria-hidden />
              Sign in
            </Link>
            <Link href="/signup" className={cn(chipBtn, "min-h-11 px-5 py-2 text-foreground")}>
              <UserPlus className="h-4 w-4" aria-hidden />
              Create account
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Non-disruptive arrival banner when background poll discovers newer posts */}
          {queuedNewCount > 0 ? (
            <button
              type="button"
              onClick={onRevealQueuedPosts}
              className={cn(
                chipBtn,
                "min-h-11 w-full justify-center border-primary/35 bg-primary/10 text-sm font-semibold text-primary hover:bg-primary/15",
              )}
            >
              <ArrowUp className="h-4 w-4" aria-hidden />
              Show {queuedNewCount} new {queuedNewCount === 1 ? "post" : "posts"}
            </button>
          ) : null}

          {loading && posts.length === 0 ? <CommunityLoading /> : null}

          {!loading && posts.length === 0 && !error ? (
            <FeedEmpty
              kind={
                hasActiveFilter
                  ? "filtered"
                  : mode === "saved"
                    ? "saved"
                    : mode === "mine"
                      ? "mine"
                      : "default"
              }
              signedIn={isSignedIn}
              onClearFilters={hasActiveFilter ? onClearAllFilters : undefined}
            />
          ) : null}

          {posts.length > 0 ? (
            <div className="space-y-2">
              {posts.map((item, index) => (
                <FeedPostRow
                  key={item.id}
                  item={item}
                  isLeading={index === 0}
                  viewerId={viewerId}
                  canModerate={canModerate}
                  aiReplyBusy={aiReplyBusyIds.has(item.id)}
                  onLike={onLike}
                  onRepost={onRepost}
                  onQuotePost={onQuotePost}
                  onToggleSave={onToggleSave}
                  onDelete={onDelete}
                  onAssistantReply={onAssistantReply}
                  onPrefetch={onPrefetchPost}
                  onRequireSignIn={onRequireSignIn}
                  {...threadPropsForPost(item.id)}
                />
              ))}
            </div>
          ) : null}

          {cursor != null ? (
            <div className="pt-1">
              <button
                type="button"
                disabled={loadingMore}
                className={cn(chipBtn, "mx-auto flex min-h-11 w-full justify-center py-2.5 text-sm sm:w-auto sm:px-6")}
                onClick={onLoadMore}
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    Loading…
                  </>
                ) : (
                  "Load more posts"
                )}
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
