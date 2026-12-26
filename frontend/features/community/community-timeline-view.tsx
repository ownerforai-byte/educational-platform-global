"use client";

import Link from "next/link";
import { MessageSquare, Plus, Search, Users } from "lucide-react";
import { CommunityFeed } from "@/features/community/community-feed";
import { CommunityPersonView } from "@/features/community/community-person-view";
import { useCommunityBoard } from "@/features/community/community-board-context";
import { CommunityErrorAlert } from "@/features/community/community-alerts";
import { CommunityCelebrationBanner } from "@/features/community/community-action-success";
import { mergeById } from "@/features/community/community-helpers";

export function CommunityTimelineView() {
  const ctx = useCommunityBoard();
  const {
    view,
    listMode,
    error,
    celebration,
    dismissCelebration,
    appliedQuery,
    category,
    postKind,
    filter,
    posts,
    queuedNewPosts,
    cursor,
    loading,
    loadingMore,
    user,
    moderate,
    aiReplyBusyIds,
    isSaved,
    threadPropsForPost,
    requestSignIn,
    setAppliedQuery,
    setCategory,
    setPostKind,
    setFilter,
    onLike,
    onQuotePost,
    onRepost,
    onToggleSave,
    onDeletePost,
    onAssistantReply,
    handlePrefetchPost,
    handleLoadMoreFeed,
    setPosts,
    setQueuedNewPosts,
  } = ctx;

  const isSignedIn = Boolean(user);

  return (
    <>
      <div className="overflow-hidden rounded-xl bg-[#0B6B8A] text-white shadow-sm">
        <div
          className={
            isSignedIn
              ? "flex items-center justify-between gap-2 px-3 py-2"
              : "flex items-center justify-between gap-2 px-3.5 py-2.5"
          }
        >
          <h1 className="text-base font-bold tracking-tight">Community</h1>
          {isSignedIn ? (
            <div className="flex items-center gap-0.5">
              <Link
                href="/users"
                aria-label="Find students"
                title="Find students"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white/15"
              >
                <Search className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/ai/community/chat"
                aria-label="Lounge chat"
                title="Lounge chat"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white/15"
              >
                <MessageSquare className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/ai/community/new"
                aria-label="New post"
                title="New post"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0B6B8A] transition hover:bg-white/90"
              >
                <Plus className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          ) : null}
        </div>
        {isSignedIn ? (
          <div className="grid grid-cols-4 text-center text-xs font-bold">
            <span className="flex flex-col items-center pt-2 text-white">
              <span className="pb-1.5">Community</span>
              <span className="h-[3px] w-3/4 rounded-full bg-white" />
            </span>
            <Link href="/ai/community/sets" className="flex flex-col items-center pt-2 text-white/75 transition hover:text-white">
              <span className="pb-1.5">CEE sets</span>
              <span className="h-[3px] w-3/4 rounded-full bg-transparent" />
            </Link>
            <Link href="/users" className="flex flex-col items-center pt-2 text-white/75 transition hover:text-white">
              <span className="inline-flex items-center gap-1 pb-1.5">
                <Users className="h-3.5 w-3.5" aria-hidden />
                Friends
              </span>
              <span className="h-[3px] w-3/4 rounded-full bg-transparent" />
            </Link>
            <Link href="/ai/community/chat" className="flex flex-col items-center pt-2 text-white/75 transition hover:text-white">
              <span className="inline-flex items-center gap-1 pb-1.5">
                <MessageSquare className="h-3.5 w-3.5" aria-hidden />
                Chats
              </span>
              <span className="h-[3px] w-3/4 rounded-full bg-transparent" />
            </Link>
          </div>
        ) : (
          <div className="flex border-t border-white/15 px-3 py-1.5 text-xs font-semibold">
            <Link href="/ai/community/sets" className="rounded-full bg-white/15 px-3 py-1 text-white transition hover:bg-white/25">
              CEE &amp; NEB sets
            </Link>
          </div>
        )}
      </div>

      <CommunityErrorAlert error={error} />
      {celebration ? (
        <CommunityCelebrationBanner
          action={celebration.kind}
          postId={celebration.postId}
          onDismiss={dismissCelebration}
        />
      ) : null}

      {view === "feed" || view === "mine" ? (
        <CommunityFeed
          mode={listMode}
          appliedQuery={appliedQuery}
          category={category}
          postKind={postKind}
          filter={filter}
          posts={posts}
          queuedNewCount={queuedNewPosts.length}
          cursor={cursor}
          loading={loading}
          loadingMore={loadingMore}
          error={error}
          viewerId={user?.id}
          canModerate={moderate}
          aiReplyBusyIds={aiReplyBusyIds}
          isSaved={isSaved}
          threadPropsForPost={threadPropsForPost}
          onApplySearch={(nextQuery) => setAppliedQuery(nextQuery)}
          onSelectCategory={(nextCategory) => setCategory(nextCategory)}
          onSelectPostKind={(nextKind) => setPostKind(nextKind)}
          onSelectFilter={(nextFilter) => setFilter(nextFilter)}
          onClearAllFilters={() => {
            setAppliedQuery("");
            setCategory("");
            setPostKind("");
            setFilter("latest");
          }}
          onRevealQueuedPosts={() => {
            setPosts((current) => mergeById(current, [...queuedNewPosts, ...current]));
            setQueuedNewPosts([]);
          }}
          onLoadMore={handleLoadMoreFeed}
          onLike={onLike}
          onRepost={onRepost}
          onQuotePost={onQuotePost}
          onToggleSave={onToggleSave}
          onDelete={(postId) => void onDeletePost(postId)}
          onAssistantReply={onAssistantReply}
          onPrefetchPost={handlePrefetchPost}
          onRequireSignIn={requestSignIn}
        />
      ) : null}

      {view === "person" ? <CommunityPersonView /> : null}
    </>
  );
}