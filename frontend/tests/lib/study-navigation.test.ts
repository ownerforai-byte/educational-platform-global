import { describe, expect, it } from "vitest";
import { APP_TABS, NAV_HREFS } from "@/lib/core/navigation";
import { activeStudyTab, navigationAccess, studyDestinations, studyMenu } from "@/lib/core/study-navigation";

const member = { role: "member" };
const plus = { plan: "plus" };
const owner = { role: "owner" };
const links = (user: typeof member | null) => studyMenu(user).flatMap(g => g.rows.map(r => r.item.href));

describe("Study navigation", () => {
  it("assigns every registered destination once and keeps class details in the browser", () => {
    expect(studyDestinations.map(d => d.id)).toEqual(NAV_HREFS);
    expect(studyDestinations.filter(d => !d.group)).toEqual([]);
    const visible = links(owner);
    expect(new Set(visible).size).toBe(visible.length);
    expect(visible.sort()).toEqual(NAV_HREFS.filter(href => !/^\/class-\d+-notes\//.test(href)).sort());
    expect(studyMenu(owner)[0].rows.map(r => r.item.label)).toEqual(["Home", "Learn", "AI Tools", "Community", "My Space"]);
    expect(studyMenu(owner)[0].rows.map(r => r.item.href)).toEqual(APP_TABS.map(t => t.href));
  });

  it.each([
    ["/home/plus", "/home"], ["/ai/community/posts/12", "/ai/community"],
    ["/community/physics", "/ai/community"], ["/class-6-notes/nepali-6", "/subjects"],
    ["/practice/mistakes", "/subjects"], ["/results/session", "/subjects"],
    ["/ai-quiz/history", "/subjects"], ["/ai/math?topic=functions", "/ai"],
    ["/profile/edit", "/profile"], ["/profiled", undefined],
  ])("selects the correct parent for %s", (path, parent) => {
    expect(activeStudyTab(path)).toBe(parent);
  });

  it("matches hiding, tier and unlock state to the closest live section", () => {
    expect(navigationAccess("/ai/math", member).visible).toBe(false);
    expect(navigationAccess("/ai/math", member, { "veer-math": "member" })).toEqual({
      visible: true, locked: false, tier: "member",
    });
    expect(navigationAccess("/ai/math", plus, { "veer-math": "owner" })).toEqual({
      visible: false, locked: true, tier: "owner",
    });
    expect(navigationAccess("/ai/community", null, { "veer-studio": "owner" }).locked).toBe(false);
    expect(navigationAccess("/profile/edit", member).locked).toBe(true);
    expect(navigationAccess("/profile/edit", member, { "progress-profile": "member" }).locked).toBe(false);
  });

  it("keeps membership, earned study credits and owner tools distinct", () => {
    const earned = { ...member, credits: 100 };
    expect(navigationAccess("/chat", earned).locked).toBe(false);
    expect(navigationAccess("/changelog", earned).locked).toBe(true);
    expect(navigationAccess("/changelog", plus).locked).toBe(false);
    for (const href of ["/ai/quad", "/owner", "/owner/users", "/controller"]) {
      expect(navigationAccess(href, earned, { "owner-console": "member" }).visible).toBe(false);
      expect(links(member)).not.toContain(href);
      expect(links(null)).not.toContain(href);
    }
    expect(links(null)).not.toContain("/profile");
    expect(links(null)).toContain("/ai/community");
    expect(links(member)).toContain("/settings");
  });
});
