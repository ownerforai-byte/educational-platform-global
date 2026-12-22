import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ReferralWelcome } from "@/features/credits/referral-welcome";
import { readReferralParam } from "@/lib/api/referrals";

const state = vi.hoisted(() => ({
  user: { id: "receiver", email: "friend@example.com" },
  api: vi.fn(),
}));
vi.mock("@/features/auth/hooks/use-session", () => ({
  useSession: () => ({ user: state.user, isLoading: false }),
}));
vi.mock("@/lib/api/referrals", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/api/referrals")>(),
  getReferralRewards: state.api,
}));

describe("referral welcome", () => {
  beforeEach(() => {
    localStorage.clear();
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
    state.api.mockReset();
  });

  it("keeps the device suffix when pasting an invite", () => {
    expect(readReferralParam("https://example.com/signup?ref=rn7k9mp2ql4vb8nz3x12345678"))
      .toBe("RN7K9MP2QL4VB8NZ3X12345678");
  });

  it.each(["sender", "receiver"])("shows a confirmed reward once for the %s", async role => {
    const senderEmail = "inviter@example.com";
    const receiverEmail = "friend@example.com";
    state.user = { id: role, email: role === "sender" ? senderEmail : receiverEmail };
    state.api.mockResolvedValue({ rewards: [{ id: "paid", role, senderEmail, receiverEmail, reward: 100 }] });
    const first = render(<ReferralWelcome />);
    expect(await screen.findByText("+100 Sparks each")).toBeTruthy();
    expect(screen.getByText(senderEmail)).toBeTruthy();
    expect(screen.getByText(receiverEmail)).toBeTruthy();
    fireEvent.click(screen.getByText("Continue"));
    expect(screen.queryByText("+100 Sparks each")).toBeNull();
    first.unmount();
    render(<ReferralWelcome />);
    await waitFor(() => expect(state.api).toHaveBeenCalledTimes(2));
    expect(screen.queryByText("+100 Sparks each")).toBeNull();
  });
});
