import { describe, expect, test } from "vitest";
import { AA_TEXT, blend, contrast } from "@/lib/color/contrast";
import { siteHost, siteTile, siteTilePalette } from "@/lib/links/site-color";
import { pageThemeSchema } from "@/lib/pages/document";
import { checkPageContrast, effectiveTheme, getPageTheme, pageFonts, pageThemes } from "@/lib/pages/themes";
import { qrParts } from "@/lib/qr/render";

describe("contrast", () => {
  test("matches the WCAG extremes", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrast("#777777", "#777777")).toBe(1);
  });

  test("blends a colour over another", () => {
    expect(blend("#ffffff", "#000000", 0.5)).toBe("#808080");
    expect(blend("#ff0000", "#0000ff", 1)).toBe("#ff0000");
  });
});

describe("bio page themes", () => {
  test.each(pageThemes.map((t) => [t.name, t] as const))("%s passes WCAG AA everywhere", (_, theme) => {
    expect(checkPageContrast(theme)).toEqual([]);
  });

  test("flags a theme a visitor couldn't read", () => {
    const unreadable = { ...getPageTheme("paper"), palette: { ...getPageTheme("paper").palette, text: "#d0d0d0" } };
    expect(checkPageContrast(unreadable).map((i) => i.pair)).toContain("text on background");
  });

  test("ids are unique and every font exists", () => {
    expect(new Set(pageThemes.map((t) => t.id)).size).toBe(pageThemes.length);
    for (const t of pageThemes) {
      expect(pageFonts).toHaveProperty(t.fontId);
      if ("titleFontId" in t) expect(pageFonts).toHaveProperty(t.titleFontId);
    }
  });

  test("keeps every theme id pages were saved with, and has light, dark and colourful choices", () => {
    const ids = pageThemes.map((t) => t.id);
    for (const id of ["paper", "ink", "ember", "dune", "lagoon", "matcha", "pop", "night", "blush", "mono", "riso", "chrome"]) expect(ids).toContain(id);
    for (const mood of ["light", "dark", "colour"]) expect(pageThemes.filter((t) => t.mood === mood).length).toBeGreaterThanOrEqual(6);
  });

  test("a hand-picked font replaces the preset's title font and its italic", () => {
    const doc = { theme: { baseThemeId: "blush", colorScheme: "system", overrides: { fontId: "jetbrains-mono" } } } as unknown as Parameters<typeof effectiveTheme>[0];
    expect(effectiveTheme(doc)).toMatchObject({ fontId: "jetbrains-mono", titleFontId: "jetbrains-mono", title: { italic: false } });
  });

  test("the Page document only accepts registered themes and fonts", () => {
    expect(pageThemeSchema.safeParse({ baseThemeId: "dune", overrides: { fontId: "unbounded", buttonStyle: "glass" } }).success).toBe(true);
    expect(pageThemeSchema.safeParse({ baseThemeId: "vaporwave" }).success).toBe(false);
    expect(pageThemeSchema.safeParse({ baseThemeId: "paper", overrides: { fontId: "comic-sans" } }).success).toBe(false);
  });

  test("an unknown id falls back to the default theme", () => {
    expect(getPageTheme("nope").id).toBe("paper");
  });
});

describe("site-icon tiles", () => {
  test("the same host always gets the same tile, with or without www", () => {
    const a = siteTile("https://www.cafezawadi.co.ke/winter-menu.pdf");
    expect(siteTile("cafezawadi.co.ke/other")).toEqual(a);
    expect(a.initial).toBe("C");
    expect(siteHost("https://www.youtube.com/watch?v=1")).toBe("youtube.com");
  });

  test("handles input that isn't a URL", () => {
    expect(siteTile("not a url").initial).toBe("?");
  });

  test("every tile colour is readable with white initials", () => {
    for (const c of siteTilePalette) expect(contrast("#ffffff", c)).toBeGreaterThanOrEqual(AA_TEXT);
  });
});

describe("QR codes", () => {
  test("lays out a short link with three finders and a cleared centre", () => {
    const qr = qrParts("https://ruka.to/winter");
    expect(qr.size).toBeGreaterThanOrEqual(25);
    expect(qr.finders).toHaveLength(3);
    expect(qr.dots.length).toBeGreaterThan(0);
    expect(qr.logo).not.toBeNull();
    // Error correction H recovers 30%; keep the logo well inside that.
    expect(qr.logoCoverage).toBeGreaterThan(0);
    expect(qr.logoCoverage).toBeLessThan(0.1);
  });

  test("is deterministic", () => {
    expect(qrParts("https://ruka.to/menu")).toEqual(qrParts("https://ruka.to/menu"));
  });

  test("clears nothing on large codes, where the centre holds an alignment pattern", () => {
    const qr = qrParts(`https://ruka.to/${"x".repeat(120)}`);
    expect(qr.size).toBeGreaterThanOrEqual(45);
    expect(qr.logo).toBeNull();
    expect(qr.logoCoverage).toBe(0);
  });
});
