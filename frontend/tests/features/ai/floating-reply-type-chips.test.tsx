import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";

import { FloatingReplyTypeChips } from "@/features/ai/reply-types";

describe("FloatingReplyTypeChips", () => {
  const onChange = vi.fn();

  beforeEach(() => {
    cleanup();
    onChange.mockClear();
  });

  it("stays hidden and untabbable while the draft is empty", () => {
    render(
      <FloatingReplyTypeChips visible={false} value="classification" onChange={onChange} />,
    );
    const chip = screen.getByRole("button", { name: /Type 2/, hidden: true });
    expect(chip.closest("[aria-hidden]")).toHaveAttribute("aria-hidden", "true");
    expect(chip).toHaveAttribute("tabindex", "-1");
  });

  it("floats in with all four types once typing starts", () => {
    render(
      <FloatingReplyTypeChips visible={true} value="classification" onChange={onChange} />,
    );
    expect(screen.getByText("Reply type")).toBeTruthy();
    expect(screen.getByText("Type 1")).toBeTruthy();
    expect(screen.getByText("Type 2")).toBeTruthy();
    expect(screen.getByText("Type 3")).toBeTruthy();
    expect(screen.getByText("Type 4")).toBeTruthy();
  });

  it("highlights the active type", () => {
    render(<FloatingReplyTypeChips visible={true} value="worldclass" onChange={onChange} />);
    const active = screen.getByRole("button", { name: /Type 3/ });
    expect(active.className).toContain("bg-emerald-500/15");
    const inactive = screen.getByRole("button", { name: /Type 2/ });
    expect(inactive.className).not.toContain("bg-emerald-500/15");
  });

  it("switches the reply type when a chip is tapped", () => {
    render(
      <FloatingReplyTypeChips visible={true} value="classification" onChange={onChange} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Type 4/ }));
    expect(onChange).toHaveBeenCalledWith("formal");
    fireEvent.click(screen.getByRole("button", { name: /Type 2/ }));
    expect(onChange).toHaveBeenCalledWith("standard");
  });
});
