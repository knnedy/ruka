import { describe, expect, it } from "vitest";
import { busiestSlot, heatGrid, localHeat, parseStatsQuery, recapParts, shapeSeries, sourceLabel, statsHref, statsWindow } from "@/lib/links/link-stats";
import { qrTarget } from "@/lib/qr/target";

const NOW = new Date("2027-03-10T15:20:00Z");

describe("Link stats query", () => {
  it("defaults to 30 days and drops unknown or oversized params", () => {
    expect(parseStatsQuery({ range: "1y", source: "instagram.com", city: "x".repeat(201), foo: "bar" }))
      .toEqual({ range: "30d", filters: { source: "instagram.com" } });
    expect(parseStatsQuery({ range: "24h", country: ["KE", "UG"] })).toEqual({ range: "24h", filters: {} });
  });

  it("toggles a filter in the URL and leaves the default range out", () => {
    const q = parseStatsQuery({ range: "7d", source: "qr" });
    expect(statsHref("/links/a", q, { toggle: ["city", "Nairobi"] })).toBe("/links/a?range=7d&source=qr&city=Nairobi");
    expect(statsHref("/links/a", q, { toggle: ["source", "qr"], range: "30d" })).toBe("/links/a");
  });
});

describe("Link stats window", () => {
  it("ends 30 days at today and puts the 30 before right behind it", () => {
    const w = statsWindow("30d", NOW);
    expect(w.buckets).toHaveLength(30);
    expect(w.buckets.at(-1)?.key).toBe("2027-03-10");
    expect(w.from.toISOString()).toBe("2027-02-09T00:00:00.000Z");
    expect(w.to.toISOString()).toBe("2027-03-11T00:00:00.000Z");
    expect(w.prevBuckets[0].key).toBe("2027-01-10");
  });

  it("uses hours for 24 hours", () => {
    const w = statsWindow("24h", NOW);
    expect(w.unit).toBe("hour");
    expect(w.buckets.at(-1)?.key).toBe("2027-03-10T15");
    expect(w.buckets[0].key).toBe("2027-03-09T16");
  });

  it("lines up the previous period and fills gaps with zero", () => {
    const w = statsWindow("7d", NOW);
    const s = shapeSeries(w, [{ bucket: "2027-03-10", clicks: 5, people: 4, qr: 1, bio: 0 }], [{ bucket: "2027-03-03", clicks: 2, people: 2, qr: 0, bio: 0 }]);
    expect(s.at(-1)).toMatchObject({ key: "2027-03-10", clicks: 5, prev: { clicks: 2 } });
    expect(s[0]).toMatchObject({ clicks: 0, prev: { clicks: 0 } });
  });
});

describe("Link stats labels", () => {
  it("names sources people recognise", () => {
    expect(sourceLabel("qr").label).toBe("QR code");
    expect(sourceLabel("instagram.com").label).toBe("Instagram");
    expect(sourceLabel("google.co.ke").label).toBe("Google");
    expect(sourceLabel("blog.example.com")).toEqual({ label: "blog.example.com", kind: "site" });
  });

  it("moves the weekly grid into local time and names the busiest block", () => {
    const utc = new Array(168).fill(0);
    utc[6 * 24 + 7] = 30; // Saturday 07:00 UTC is 10:00 in Nairobi
    const grid = heatGrid(localHeat(utc, 180));
    expect(grid[5][3]).toBe(30);
    expect(busiestSlot(grid)).toBe("Saturdays, 9 am to noon");
    expect(busiestSlot(heatGrid(new Array(168).fill(0)))).toBeNull();
    expect(localHeat([...new Array(167).fill(0), 4], 60)[0]).toBe(4);
  });

  it("writes the summary sentence", () => {
    expect(recapParts({ clicks: 3412, previous: 2751, range: "30d", topSource: "Instagram", qrShare: 38 }))
      .toEqual({ lead: "3,412 clicks in the last 30 days", trend: { text: "up 24%", up: true }, rest: ". Instagram sent the most, and QR scans brought 38%." });
    expect(recapParts({ clicks: 0, previous: 0, range: "7d", topSource: null, qrShare: 0 }).trend).toBeNull();
  });

  it("marks QR scans on the short link", () => {
    expect(qrTarget("https://ruka.to/kiln")).toBe("https://ruka.to/kiln?qr=1");
  });
});
