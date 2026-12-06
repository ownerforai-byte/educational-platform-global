import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FooterQuote } from "@/components/layout/footer-quote";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("FooterQuote", () => {
  it("rotates the quote and its attribution together every four seconds", () => {
    vi.useFakeTimers();
    render(<FooterQuote />);

    expect(screen.getByRole("heading", { name: "Some words" })).toBeTruthy();
    expect(screen.getByText(/And though much is taken, much abides\./)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Source" }).getAttribute("href"))
      .toBe("https://en.wikisource.org/wiki/Ulysses_(Tennyson)");

    act(() => {
      vi.advanceTimersByTime(3999);
    });
    expect(screen.getByText(/And though much is taken, much abides\./)).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByText(/That which we are, we are\./)).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(screen.getByText(/We are all in the gutter, but some of us are looking at the stars\./)).toBeTruthy();
    expect(screen.getByText(/Oscar Wilde/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Source" }).getAttribute("href"))
      .toBe("https://en.wikisource.org/wiki/Lady_Windermere%27s_Fan");
  });
});
