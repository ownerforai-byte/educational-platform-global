"use client";

import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Bot,
  Check,
  FileText,
  Heart,
  ImageIcon,
  MessageCircle,
  Paperclip,
  Pencil,
  Share2,
  Trash2,
} from "lucide-react";
import { sharePath, sharePost, type FeedComment, type FeedPost } from "@/lib/api/community-feed";
import { profilePath } from "@/lib/api/profile";
import { isCommunityBot, resolveFeedAuthor } from "@/lib/community-bot";
import { publicUrl } from "@/lib/site-url";
import { isCreatorAuthor } from "@/lib/owner";
import { getSubjectVisual } from "@/lib/ui/subject-visuals";
import { BotAnswerButton } from "@/features/community/bot-answer-button";
import { BotIdentityBadge } from "@/features/community/bot-identity-badge";
import { CreatorIdentityBadge } from "@/features/community/creator-identity-badge";
import { canDeleteCommunityFeed } from "@/features/community/community-helpers";
import {
  categoryLabel,
  postKindLabel,
  questionStatusClass,
  questionStatusLabel,
  relativeTime,
} from "@/features/community/community-ui";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/features/auth/types";
import { CommentList } from "@/features/community/comment-list";
import { CommentComposer } from "@/features/community/comment-composer";
import { FeedMediaStrip } from "@/features/community/feed-media-strip";
import { QuotedPostCard } from "@/features/community/quoted-post-card";
import { MarkdownBody } from "@/features/community/markdown-body";
import type { SignInAction } from "@/features/community/sign-in-overlay";

function attachmentSummary(files: FeedPost["attachments"]): {
  label: string;
  kind: "image" | "pdf" | "mixed";
} | null {
  if (files.length === 0) return null;
  if (files.length === 1) {
    const first = files[0];
    if (first.contentType.startsWith("image/")) return { label: "1 image", kind: "image" };
    if (first.contentType === "application/pdf") return { label: "1 PDF", kind: "pdf" };
    return { label: "1 file", kind: "mixed" };
  }
  const allImages = files.every((f) => f.contentType.startsWith("image/"));
  if (allImages) return { label: `${files.length} images`, kind: "image" };
  return { label: `${files.length} files`, kind: "mixed" };
}

export interface FeedPostRowThreadProps {
  viewer?: SessionUser | null;
  commentsExpanded: boolean;
  /** True while Veer is generating a reply for this post in the background. */
  botTyping?: boolean;
  threadComments: FeedComment[];
  threadLoading: boolean;
  threadError: string | null;
  followUpBotCommentId: string | null;
  composerFocusTrigger: number;
  onToggleComments: (postId: string) => void;
  onSelectFollowUp: (commentId: string) => void;
  onClearFollowUp: () => void;
  onFollowChange: (authorId: string, following: boolean) => void;
  onSubmitComment: (
    postId: string,
    body: string,
    followUpToBot: boolean,
    replyToCommentId?: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  onSaveCommentEdit: (postId: string, commentId: string, nextBody: string) => Promise<{ ok: boolean; error?: string }>;
  onDeleteComment: (postId: string, commentId: string) => void;
  onAcceptAnswer?: (postId: string, commentId: string) => void;
  onToggleCommentLike?: (postId: string, commentId: string) => void;
}

export interface FeedPostRowProps extends FeedPostRowThreadProps {
  item: FeedPost;
  isLeading?: boolean;
  viewerId?: string | null;
  canModerate: boolean;
  saved?: boolean;
  aiReplyBusy: boolean;
  onLike: (item: FeedPost) => void;
  onRepost?: (item: FeedPost) => void;
  onQuotePost?: (item: FeedPost) => void;
  onToggleSave: (postId: string) => void;
  onDelete: (postId: string) => void;
  onAssistantReply: (item: FeedPost) => void;
  onPrefetch?: (postId: string) => void;
  /** Opens the sign-in overlay for signed-out viewers (share / comment). */
  onRequireSignIn?: (action: SignInAction) => void;
}

export const FeedPostRow = memo(function FeedPostRow({
  item,
  isLeading = false,
  viewerId,
  canModerate,
  saved,
  aiReplyBusy,
  onLike,
  // NOTE: repost/quote stay in the props contract (callers still pass them)
  // but the action bar shows exactly three stat boxes — like, comment, share
  // (owner 2026-11-27: "keep only one, count + below it its link").
  onToggleSave,
  onDelete,
  onAssistantReply,
  onPrefetch,
  onRequireSignIn,
  viewer = null,
  commentsExpanded,
  botTyping = false,
  threadComments,
  threadLoading,
  threadError,
  followUpBotCommentId,
  composerFocusTrigger,
  onToggleComments,
  onSelectFollowUp,
  onClearFollowUp,
  onFollowChange,
  onSubmitComment,
  onSaveCommentEdit,
  onDeleteComment,
  onAcceptAnswer,
  onToggleCommentLike,
}: FeedPostRowProps) {
  const rowRef = useRef<HTMLElement | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [shareCount, setShareCount] = useState<number | null>(null);
  /** Copies the public link and bumps the persisted share count. */
  const share = () => {
    // Shares are counted per account — a signed-out viewer gets the overlay.
    if (!viewerId) {
      onRequireSignIn?.("share");
      return;
    }
    const url = publicUrl(sharePath(item.id));
    const done = () => {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2000);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(done, () => {});
    } else {
      const area = document.createElement("textarea");
      area.value = url;
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        done();
      } finally {
        area.remove();
      }
    }
    void sharePost(item.id)
      .then((res) => setShareCount(res.shareCount))
      .catch(() => undefined);
  };
  useEffect(() => {
    if (!commentsExpanded) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      // Radix portals dropdown content (a comment's Edit/Delete menu) to
      // document.body, outside rowRef. Interacting with that menu must not
      // collapse the thread mid-gesture and unmount the menu.
      if (
        target instanceof Element &&
        target.closest('[data-radix-popper-content-wrapper], [data-radix-menu-content], [role="menu"]')
      ) {
        return;
      }
      if (target instanceof Node && !rowRef.current?.contains(target)) {
        onToggleComments(item.id);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [commentsExpanded, item.id, onToggleComments]);
  const author = resolveFeedAuthor(item.author);
  const botAuthor = isCommunityBot(author.id);
  const creatorAuthor = !botAuthor && isCreatorAuthor(author);
  const authorHref = profilePath(author.username, author.id);
  const postHref = sharePath(item.id);
  const own = Boolean(viewerId && viewerId === item.author.id);
  const canEditPost = own;
  const canDeletePost = own || canDeleteCommunityFeed(viewer ?? null);
  const canInvokeBot = Boolean(
    viewer && !botAuthor && item.assistantReply?.canApprove && !item.assistantReply?.posted,
  );
  const botReplied = Boolean(item.assistantReply?.posted);
  const filesMeta = attachmentSummary(item.attachments);
  const visual = item.category !== "general" ? getSubjectVisual(item.category) : null;
  // Prefer the server truth (savedByYou) but fall back to the local saved set
  // so the Saved-posts view stays visually consistent.
  const savedNow = Boolean(saved || item.savedByYou);

  const warm = () => onPrefetch?.(item.id);

  return (
    <article
      ref={rowRef}
      className="overflow-hidden rounded-md border border-border/90 bg-card transition-[border-color,box-shadow] duration-200 ease-out motion-safe:animate-fade-in motion-safe:hover:border-border motion-safe:hover:shadow-sm"
    >
      <div className="space-y-1 px-2.5 py-2 sm:px-3">
          {/* Top metadata line: category, author, time, resource & Veer indicators */}
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted-foreground">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded px-1.5 py-px text-[10px] font-medium",
                visual ? visual.badge : "border border-border/80 bg-muted/50 text-foreground",
              )}
            >
              {visual ? <span aria-hidden>{visual.glyph}</span> : null}
              {categoryLabel(item.category)}
            </span>
            {postKindLabel(item.kind) ? (
              <span className="rounded border border-border/70 bg-background px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                {postKindLabel(item.kind)}
              </span>
            ) : null}
            {item.kind === "question" ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-1.5 py-px text-[10px] font-bold",
                  questionStatusClass(item.kind, item.solved),
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    item.solved ? "bg-emerald-500" : "bg-amber-500 animate-pulse motion-reduce:animate-none",
                  )}
                />
                {questionStatusLabel(item.kind, item.solved)}
              </span>
            ) : null}

            <Link
              href={authorHref}
              className={cn(
                "truncate font-medium hover:text-foreground hover:underline",
                botAuthor && "text-primary font-semibold",
              )}
            >
              {author.fullName}
            </Link>
            {botAuthor ? (
              <BotIdentityBadge compact />
            ) : creatorAuthor ? (
              <CreatorIdentityBadge compact />
            ) : null}

            <time
              dateTime={item.createdAt}
              title={new Date(item.createdAt).toLocaleString()}
              className="text-xs tabular-nums text-muted-foreground"
            >
              {relativeTime(item.createdAt)}
            </time>

            {filesMeta ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-muted/60 px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
                {filesMeta.kind === "image" ? (
                  <ImageIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                ) : filesMeta.kind === "pdf" ? (
                  <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden />
                ) : (
                  <Paperclip className="h-3.5 w-3.5 shrink-0" aria-hidden />
                )}
                {filesMeta.label}
              </span>
            ) : null}

            {botReplied ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">
                <Bot className="h-3.5 w-3.5 shrink-0" aria-hidden />
                Veer replied
              </span>
            ) : null}
          </div>

          {/* Title + compact plain-text excerpt */}
          <h2
            className={cn(
              "font-semibold leading-snug tracking-tight text-foreground",
              isLeading ? "font-display text-base sm:text-lg" : "text-sm",
            )}
          >
            <Link
              href={postHref}
              onMouseEnter={warm}
              onFocus={warm}
              className="rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {item.title}
            </Link>
          </h2>

          {/* The post appears in full — nothing is truncated in the feed */}
          {item.body ? (
            <MarkdownBody
              text={item.body}
              className="text-sm leading-relaxed text-foreground/90"
            />
          ) : null}

          {item.quotedPost ? (
            <QuotedPostCard post={item.quotedPost} className="mt-1" />
          ) : null}

          {item.attachments.length > 0 ? (
            <FeedMediaStrip files={item.attachments} compact={!isLeading} className="mt-1" />
          ) : null}
      </div>

      <div className="flex items-center justify-between gap-1 border-t border-border/50 px-2 py-1 sm:px-3">
        {/* Exact 4-item native app spacing: Like · Comment · Share · Save */}
        <button
          type="button"
          onClick={() => onLike(item)}
          aria-pressed={item.likedByYou}
          aria-label={item.likedByYou ? `Unlike (${item.likeCount})` : `Like (${item.likeCount})`}
          className={cn(
            "inline-flex h-8 items-center gap-1 rounded-full px-2 text-xs font-medium transition-colors active:scale-95",
            item.likedByYou
              ? "font-semibold text-rose-500"
              : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
          )}
        >
          <Heart className={cn("h-4 w-4 shrink-0", item.likedByYou && "fill-current")} aria-hidden />
          <span key={`like-${item.likeCount}`} className="tabular-nums">{item.likeCount}</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleComments(item.id)}
          aria-expanded={commentsExpanded}
          aria-label={`Comments (${item.commentCount ?? 0})`}
          className={cn(
            "inline-flex h-8 items-center gap-1 rounded-full px-2 text-xs font-medium transition-colors active:scale-95",
            commentsExpanded
              ? "font-semibold text-[#0B6B8A]"
              : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
          )}
        >
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden />
          <span key={`comments-${item.commentCount ?? 0}`} className="tabular-nums">{item.commentCount ?? 0}</span>
        </button>

        <button
          type="button"
          onClick={share}
          aria-label={`Share (${shareCount ?? item.shareCount ?? 0})`}
          className={cn(
            "inline-flex h-8 items-center gap-1 rounded-full px-2 text-xs font-medium transition-colors active:scale-95",
            shareCopied
              ? "font-semibold text-emerald-600 dark:text-emerald-400"
              : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
          )}
        >
          {shareCopied ? (
            <Check className="h-4 w-4 shrink-0" aria-hidden />
          ) : (
            <Share2 className="h-4 w-4 shrink-0" aria-hidden />
          )}
          <span key={`share-${shareCount ?? item.shareCount ?? 0}`} className="tabular-nums">
            {shareCopied ? "Copied" : (shareCount ?? item.shareCount ?? 0)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(item.id)}
          aria-pressed={savedNow}
          aria-label={savedNow ? "Remove from saved" : "Save post"}
          className={cn(
            "inline-flex h-8 items-center gap-1 rounded-full px-2 text-xs font-medium transition-colors active:scale-95",
            savedNow
              ? "font-semibold text-[#0B6B8A]"
              : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
          )}
        >
          <Bookmark className={cn("h-4 w-4 shrink-0", savedNow && "fill-current")} aria-hidden />
          <span>{savedNow ? "Saved" : "Save"}</span>
        </button>

        {(canInvokeBot || canEditPost || canDeletePost) ? (
          <div className="flex items-center gap-0.5">
            {canInvokeBot ? (
              <BotAnswerButton
                visible
                busy={aiReplyBusy}
                variant="comment"
                onPublish={() => onAssistantReply(item)}
              />
            ) : null}

            {canEditPost ? (
              <Link
                href={`/ai/community/posts/${item.id}/edit`}
                aria-label="Edit post"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden />
              </Link>
            ) : null}
            {canDeletePost ? (
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                aria-label="Delete post"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {commentsExpanded ? (
        <section
          aria-label={`Replies on ${item.title}`}
          className="border-t border-border/80 bg-muted/20 px-2.5 py-2.5 motion-safe:animate-fade-in sm:px-3"
        >
          {threadError ? <p role="alert" className="px-1 pt-2 text-sm text-destructive">{threadError}</p> : null}
          <CommentComposer
            signedIn={Boolean(viewer)}
            viewerName={viewer?.fullName}
            isBotPost={botAuthor}
            replyTo={threadComments.find((comment) => comment.id === followUpBotCommentId) ?? null}
            focusTrigger={composerFocusTrigger}
            onClearReply={onClearFollowUp}
            onRequireSignIn={() => onRequireSignIn?.("comment")}
            onSubmitComment={(body, followUp, replyToCommentId) =>
              onSubmitComment(item.id, body, followUp, replyToCommentId)
            }
          />
          {threadLoading ? (
            <p role="status" className="flex items-center gap-2 px-1 py-3 text-sm text-muted-foreground"><span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />Loading replies…</p>
          ) : (
            <CommentList
              comments={threadComments}
              viewer={viewer}
              botTyping={botTyping}
              followUpBotCommentId={followUpBotCommentId}
              postKind={item.kind}
              postAuthorId={item.author.id}
              postAuthorName={item.author.fullName}
              acceptedCommentId={item.acceptedCommentId}
              onSelectFollowUp={onSelectFollowUp}
              onOpenComposer={() => undefined}
              onFollowChange={onFollowChange}
              onSaveEdit={(commentId, body) => onSaveCommentEdit(item.id, commentId, body)}
              onDelete={(commentId) => onDeleteComment(item.id, commentId)}
              onAcceptAnswer={
                item.kind === "question" && viewer?.id === item.author.id
                  ? (commentId) => onAcceptAnswer?.(item.id, commentId)
                  : undefined
              }
              onToggleCommentLike={(commentId) => onToggleCommentLike?.(item.id, commentId)}
            />
          )}
        </section>
      ) : null}
    </article>
  );
});
