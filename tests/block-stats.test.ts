import { describe, expect, it } from "vitest";
import { compactCount, percentChange, shapeBlockStats, statWindows } from "@/lib/pages/block-stats";
import { blockSchema } from "@/lib/pages/document";
import { tileSize } from "@/lib/pages/layout";

describe("Page Block stats", () => {
  it("covers the last 7 UTC days and the 7 before them", () => {
    const w = statWindows(new Date("2027-03-10T22:00:00Z"));
    expect(w.days).toEqual(["2027-03-04", "2027-03-05", "2027-03-06", "2027-03-07", "2027-03-08", "2027-03-09", "2027-03-10"]);
    expect(w.from.toISOString()).toBe("2027-02-25T00:00:00.000Z");
    expect(w.to.toISOString()).toBe("2027-03-11T00:00:00.000Z");
  });

  it("splits Clicks per Link into this week by day and last week", () => {
    const { days } = statWindows(new Date("2027-03-10T12:00:00Z"));
    const s = shapeBlockStats([
      { linkId: "a", day: "2027-03-10", clicks: 5 },
      { linkId: "a", day: "2027-03-04", clicks: 2 },
      { linkId: "a", day: "2027-03-01", clicks: 4 },
      { linkId: "b", day: "2027-03-09", clicks: 3 },
    ], days);
    expect(s.links.a).toEqual({ clicks: 7, previous: 4, daily: [2, 0, 0, 0, 0, 0, 5] });
    expect(s.links.b.clicks).toBe(3);
    expect(s.total).toBe(10);
    expect(s.previous).toBe(4);
  });

  it("formats changes and counts for small spaces", () => {
    expect(percentChange(118, 100)).toBe(18);
    expect(percentChange(5, 0)).toBeNull();
    expect(compactCount(999)).toBe("999");
    expect(compactCount(1204)).toBe("1.2k");
    expect(compactCount(1000)).toBe("1k");
    expect(compactCount(25_400)).toBe("25k");
  });
});

describe("Grid tile sizes", () => {
  const block = (extra: Record<string, unknown>) => blockSchema.parse({ id: crypto.randomUUID(), ...extra });
  it("picks a size from the Block type unless the person chose one", () => {
    expect(tileSize(block({ type: "link", linkId: crypto.randomUUID(), label: "Shop" }))).toBe("small");
    expect(tileSize(block({ type: "link", linkId: crypto.randomUUID(), label: "Shop", featured: true }))).toBe("large");
    expect(tileSize(block({ type: "link", linkId: crypto.randomUUID(), label: "Shop", size: "wide" }))).toBe("wide");
    expect(tileSize(block({ type: "heading", text: "Hi", size: "small" }))).toBe("wide");
  });
});

describe("Pages overview weeks", () => {
  it("splits each Page's views and Clicks into this week and last week", async () => {
    const { shapePageWeeks } = await import("@/lib/pages/block-stats");
    const { days } = statWindows(new Date("2027-03-10T12:00:00Z"));
    const weeks = shapePageWeeks([
      { pageId: "p", day: "2027-03-10", views: 40, clicks: 12 },
      { pageId: "p", day: "2027-03-05", views: 10, clicks: 2 },
      { pageId: "p", day: "2027-03-01", views: 30, clicks: 9 },
      { pageId: "other", day: "2027-03-10", views: 99, clicks: 99 },
    ], ["p", "q"], days);
    expect(weeks.p).toEqual({ views: 50, previousViews: 30, clicks: 14, previousClicks: 9, dailyViews: [0, 10, 0, 0, 0, 0, 40] });
    expect(weeks.q.views).toBe(0);
    expect(weeks.other).toBeUndefined();
  });
});
