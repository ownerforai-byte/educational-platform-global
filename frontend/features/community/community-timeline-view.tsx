"use client";

import Link from "next/link";
import { MessageSquare, UserPlus, Users } from "lucide-react";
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

  return (
    <>
      <div className="overflow-hidden rounded-2xl bg-[#0B6B8A] text-white shadow-sm">
        <div className="flex items-center justify-between px-4 pt-3 pb-2">
          <h1 className="text-base font-bold tracking-tight">Community</h1>
          <div className="flex items-center gap-1.5">
            <Link
              href="/users"
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/25"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Find Students
            </Link>
            <Link
              href="/ai/community/chat"
              className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/25"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Lounge
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-3 border-t border-white/15 text-center text-xs font-semibold">
          <span className="border-b-2 border-white py-2 text-white">Community</span>
          <Link href="/users" className="inline-flex items-center justify-center gap-1 py-2 text-white/80 hover:text-white">
            <Users className="h-3.5 w-3.5" />
            Friends
          </Link>
          <Link href="/ai/community/chat" className="inline-flex items-center justify-center gap-1 py-2 text-white/80 hover:text-white">
            <MessageSquare className="h-3.5 w-3.5" />
            Chats
          </Link>
        </div>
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