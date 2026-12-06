import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "@testing-library/react";

let mockGoals = {
  preferences: {
    language: "en" as "en" | "ne",
    notifyDailyReminder: false,
    notifyStreakAlerts: false,
    reduceMotion: false,
    largeText: false,
  },
};

vi.mock("@/components/study/use-study-goals", () => ({
  useStudyGoals: () => ({
    goals: mockGoals,
    save: vi.fn(),
    guest: null,
    adoptGuest: vi.fn(),
    dropGuest: vi.fn(),
    dismissGuest: vi.fn(),
  }),
}));

import { PreferenceEffects } from "@/components/study/preference-effects";

/**
 * /settings toggles were stored but never applied to the document. This pins
 * the wiring: text size (root font size), reduced motion class, and lang.
 */
describe("PreferenceEffects", () => {
  beforeEach(() => {
    document.documentElement.style.fontSize = "";
    document.documentElement.classList.remove("reduce-motion");
    document.documentElement.lang = "en";
  });

  it("applies large text, reduced motion and language to the document", () => {
    mockGoals = {
      preferences: {
        language: "ne",
        notifyDailyReminder: false,
        notifyStreakAlerts: false,
        reduceMotion: true,
        largeText: true,
      },
    };
    render(<PreferenceEffects />);
    expect(document.documentElement.style.fontSize).toBe("112.5%");
    expect(document.documentElement.classList.contains("reduce-motion")).toBe(true);
    expect(document.documentElement.lang).toBe("ne");
  });

  it("keeps defaults when the preferences are off", () => {
    mockGoals = {
      preferences: {
        language: "en",
        notifyDailyReminder: false,
        notifyStreakAlerts: false,
        reduceMotion: false,
        largeText: false,
      },
    };
    render(<PreferenceEffects />);
    expect(document.documentElement.style.fontSize).toBe("");
    expect(document.documentElement.classList.contains("reduce-motion")).toBe(false);
    expect(document.documentElement.lang).toBe("en");
  });
});
