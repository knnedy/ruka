import { describe, expect, it } from "vitest";
import { defaultLinkLabel, looksLikeUrl } from "@/lib/pages/link-label";

describe("New Link block label", () => {
  it("uses the link's title, shortened when long", () => {
    expect(defaultLinkLabel({ destination: "https://shop.example/x", title: "  Spring kiln collection " })).toBe("Spring kiln collection");
    expect(defaultLinkLabel({ destination: "https://x.example", title: "a".repeat(80) })).toHaveLength(60);
  });

  it("falls back to the site's name, then its address", () => {
    expect(defaultLinkLabel({ destination: "https://www.instagram.com/amina.studio" })).toBe("Instagram");
    expect(defaultLinkLabel({ destination: "https://www.shop.amina.studio/spring", title: null })).toBe("shop.amina.studio");
  });
});

describe("Link picker input", () => {
  it("tells an address to shorten from a search", () => {
    expect(looksLikeUrl("https://shop.amina.studio/spring")).toBe(true);
    expect(looksLikeUrl("amina.studio/spring")).toBe(true);
    expect(looksLikeUrl("spring kiln")).toBe(false);
    expect(looksLikeUrl("kiln")).toBe(false);
  });
});
