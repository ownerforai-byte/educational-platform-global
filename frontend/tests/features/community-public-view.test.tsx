import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const push = vi.fn();
const replace = vi.fn();
const searchParamsRef = vi.hoisted(() => ({ current: new URLSearchParams() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace, refresh: vi.fn() }),
  useSearchParams: () => searchParamsRef.current,
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const sessionState = vi.hoisted(() => ({
  user: null as { id: string; fullName: string; role: string } | null,
  isLoading: false,
}));

vi.mock("@/features/auth/hooks/use-session", () => ({
  useSession: () => ({
    user: sessionState.user,
    isLoading: sessionState.isLoading,
    refresh: vi.fn(),
    logoutUser: vi.fn(),
  }),
}));

vi.mock("@/lib/hooks/use-social-notification-unread", () => ({
  useSocialNotificationUnread: () => 0,
}));

vi.mock("@/features/profile/follow-button", () => ({
  FollowButton: () => null,
}));

const listFeed = vi.fn();

vi.mock("@/lib/api/community-feed", () => ({
  COMMUNITY_CATEGORIES: [
    { id: "general", label: "General" },
    { id: "physics", label: "Physics" },
    { id: "chemistry", label: "Chemistry" },
  ],
  COMMUNITY_POST_KINDS: [
    { id: "discussion", label: "Discussion" },
    { id: "question", label: "Question" },
    { id: "resource", label: "Resource" },
  ],
  listFeed: (...args: unknown[]) => listFeed(...args),
  listTrending: vi.fn(() => Promise.resolve({ posts: [], migrated: true })),
  listMine: vi.fn(),
  getPost: vi.fn(),
  getPerson: vi.fn(),
  createPost: vi.fn(),
  updatePost: vi.fn(),
  deletePost: vi.fn(),
  toggleLike: vi.fn(),
  toggleSave: vi.fn(),
  toggleRepost: vi.fn(),
  toggleCommentLike: vi.fn(),
  setAcceptedComment: vi.fn(),
  addComment: vi.fn(),
  updateComment: vi.fn(),
  deleteComment: vi.fn(),
  deleteAttachment: vi.fn(),
  uploadAttachment: vi.fn(),
  publishAssistantReply: vi.fn(),
  sharePath: (id: string) => `/ai/community/posts/${id}`,
  attachmentFileUrl: (id: string) => `/api/community/feed/attachments/${id}/file`,
}));

import { CommunityBoard } from "@/features/community/community-board";
import { CommunityNewPost } from "@/features/community/community-new-post";

const samplePosts = [
  {
    id: "post-1",
    title: "Northern lights over Iceland",
    body: "Charged particles paint the sky.",
    category: "physics",
    kind: "discussion" as const,
    visibility: "public" as const,
    createdAt: "2026-01-02T00:00:00.000Z",
    updatedAt: "2026-01-02T00:00:00.000Z",
    author: {
      id: "author-1",
      fullName: "Verner AI",
      username: "community-bot",
      plan: "owner",
      role: "assistant",
    },
    likeCount: 2,
    likedByYou: false,
    commentCount: 0,
    saveCount: 0,
    savedByYou: false,
    attachments: [],
  },
  {
    id: "post-2",
    title: "Organic reaction mechanisms",
    body: "Quick summary of SN1 and SN2.",
    category: "chemistry",
    kind: "resource" as const,
    visibility: "public" as const,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    author: {
      id: "author-2",
      fullName: "Student",
      username: "student",
      plan: "member",
      role: "member",
    },
    likeCount: 1,
    likedByYou: false,
    commentCount: 1,
    saveCount: 0,
    savedByYou: false,
    attachments: [],
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  sessionState.user = null;
  sessionState.isLoading = false;
  searchParamsRef.current = new URLSearchParams();
  listFeed.mockResolvedValue({ posts: samplePosts, nextCursor: null, migrated: true });
});

describe("Public community feed (signed out)", () => {
  it("strips member navigation, header icons, type chips, and category chips", async () => {
    render(<CommunityBoard view="feed" />);

    expect(await screen.findByRole("heading", { name: "Northern lights over Iceland" }, { timeout: 10000 })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Organic reaction mechanisms" })).toBeInTheDocument();

    // Calls listFeed with empty category and kind even if URL had filters.
    expect(listFeed).toHaveBeenCalledTimes(1);
    expect(listFeed).toHaveBeenCalledWith(
      expect.objectContaining({ category: "", kind: "", filter: "latest" }),
    );

    // Subnav items removed
    expect(screen.queryByRole("navigation", { name: "Community sections" })).not.toBeInTheDocument();
    expect(screen.queryByRole("tablist", { name: "Community navigation" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Feed$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Spaces/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Saved/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /My posts/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Alerts/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Chat$/i })).not.toBeInTheDocument();

    // Teal header right icons and tabs removed
    expect(screen.queryByRole("link", { name: "Find students" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Lounge chat" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "New post" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Friends/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Chats/i })).not.toBeInTheDocument();

    // Type and subject chip groups removed
    expect(screen.queryByRole("group", { name: "Browse by content type" })).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Browse by category" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "All types" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Discussion" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Question" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Resource" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "All" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "General" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Physics/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Chemistry/ })).not.toBeInTheDocument();

    // Only Latest, Unanswered, Following, Solved remain
    expect(screen.getByRole("button", { name: "Latest" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Unanswered" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Following" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Solved" })).toBeInTheDocument();
  }, 15000);

  it("ignores URL category/kind query params for guests under Latest", async () => {
    searchParamsRef.current = new URLSearchParams("category=physics&kind=question");
    render(<CommunityBoard view="feed" />);

    await screen.findByRole("heading", { name: "Northern lights over Iceland" });
    expect(listFeed).toHaveBeenCalledWith(
      expect.objectContaining({ category: "", kind: "", filter: "latest" }),
    );
  });

  it.each(["Unanswered", "Following", "Solved"] as const)(
    "shows a sign-in prompt under %s without firing another listFeed call",
    async (tabName) => {
      render(<CommunityBoard view="feed" />);
      await screen.findByRole("heading", { name: "Northern lights over Iceland" });
      listFeed.mockClear();

      fireEvent.click(screen.getByRole("button", { name: tabName }));

      const gate = await screen.findByTestId("community-filter-signin");
      expect(gate).toBeInTheDocument();
      const links = gate.querySelectorAll("a");
      const hrefs = Array.from(links).map((link) => link.getAttribute("href"));
      expect(hrefs).toEqual(expect.arrayContaining(["/login", "/signup"]));
      expect(screen.queryByRole("heading", { name: "Northern lights over Iceland" })).not.toBeInTheDocument();
      await waitFor(() => {
        expect(listFeed).not.toHaveBeenCalled();
      });
    },
  );
});

describe("New post page (signed out)", () => {
  it("blocks CommunityNewPost for guests", () => {
    render(<CommunityNewPost />);
    expect(screen.getByTestId("guest-signin-note")).toBeInTheDocument();
    expect(screen.queryByLabelText("Title")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Body")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /publish/i })).not.toBeInTheDocument();
  });

  it("blocks CommunityBoard view='new' for guests", async () => {
    render(<CommunityBoard view="new" />);
    expect(await screen.findByTestId("guest-signin-note", {}, { timeout: 10000 })).toBeInTheDocument();
    expect(screen.queryByLabelText("Title")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Body")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /publish/i })).not.toBeInTheDocument();
  }, 15000);
});
