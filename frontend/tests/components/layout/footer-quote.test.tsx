import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FooterQuote } from "@/components/layout/footer-quote";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("FooterQuote", () => {
  it("shows one curated line at a time with its author, rotating every four seconds", () => {
    vi.useFakeTimers();
    render(<FooterQuote />);

    expect(screen.getByRole("heading", { name: "Some words" })).toBeTruthy();
    expect(screen.getByText(/The most beautiful thing we can experience is the mysterious\./)).toBeTruthy();
    expect(screen.getByText(/Albert Einstein/)).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(3999);
    });
    expect(screen.getByText(/The most beautiful thing we can experience is the mysterious\./)).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByText(/Two things fill the mind with ever new and increasing admiration and awe/)).toBeTruthy();
    expect(screen.getByText(/Immanuel Kant/)).toBeTruthy();
    expect(screen.queryByText(/Albert Einstein/)).toBeNull();
  });
});
