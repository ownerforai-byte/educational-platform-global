import { describe, expect, it } from "vitest";
import {
  NATURE_SCENES,
  formatNaturePostMarkdown,
  natureSceneForUtcDay,
  upgradeLegacyScenicMarkdown,
} from "../../src/services/community-bot-nature-image";

describe("community bot nature scenes", () => {
  it("rotates one scene per UTC day", () => {
    const a = natureSceneForUtcDay(new Date("2026-01-01T12:00:00Z"));
    const b = natureSceneForUtcDay(new Date("2026-01-02T12:00:00Z"));
    expect(NATURE_SCENES).toContain(a);
    expect(NATURE_SCENES).toContain(b);
    expect(a.title).not.toBe(b.title);
  });

  it("embeds external image URL in markdown when Google returns a hit", () => {
    const scene = NATURE_SCENES[0]!;
    const md = formatNaturePostMarkdown(scene, {
      url: "https://example.com/ocean.jpg",
      page: "https://example.com/gallery",
      title: "Ocean at dawn",
      width: 1200,
      height: 800,
    });
    expect(md).toContain("https://example.com/ocean.jpg");
    expect(md).toContain(scene.body);
    expect(md).toContain("example.com");
  });

  it("uses real https photography covering vegetation, waterfalls, Iceland, and Antarctica", () => {
    for (const scene of NATURE_SCENES) {
      expect(scene.fallbackImage.startsWith("https://"), scene.title).toBe(true);
      expect(scene.fallbackImage.endsWith(".svg"), scene.title).toBe(false);
    }
    const titles = NATURE_SCENES.map((s) => s.title.toLowerCase()).join(" | ");
    expect(titles).toContain("amazon");
    expect(titles).toContain("waterfall");
    expect(titles).toContain("iceland");
    expect(titles).toContain("antarctica");
  });

  it("upgrades legacy scenic SVG markdown and dev captions to real photography", () => {
    const legacy = `![Himalayan peaks](/community/vibes/himalaya.svg "Himalayan peaks")\n\nExam week is a climb.\n\n*Study pause — local scenic placeholder (add GOOGLE_CSE_API_KEY for live nature photos).*`;
    const upgraded = upgradeLegacyScenicMarkdown(legacy, "Himalayan peaks");
    expect(upgraded).toContain("https://images.unsplash.com/");
    expect(upgraded).not.toContain("/community/vibes/himalaya.svg");
    expect(upgraded).not.toContain("GOOGLE_CSE_API_KEY");
    expect(upgraded).toContain("Daily study pause");
  });

  it("falls back to curated high-res nature photo with student-facing caption when live search is unavailable", () => {
    const scene = NATURE_SCENES[3]!;
    const md = formatNaturePostMarkdown(scene, null);
    expect(md).toContain(scene.fallbackImage);
    expect(md.startsWith("![")).toBe(true);
    expect(md).toContain("Daily study pause");
    expect(md).not.toContain("GOOGLE_CSE_API_KEY");
  });
});