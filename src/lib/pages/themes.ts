import { AA_TEXT, blend, contrast } from "@/lib/color/contrast";
import type { PageBackground, PageDocument } from "./document";

// Registries the Page document's `baseThemeId` and `fontId` are checked against.
export const pageFonts = {
  schibsted: { label: "Grotesk", family: "Schibsted Grotesk" },
  "young-serif": { label: "Serif", family: "Young Serif" },
  "archivo-black": { label: "Heavy", family: "Archivo Black" },
  "space-grotesk": { label: "Space", family: "Space Grotesk" },
  "jetbrains-mono": { label: "Mono", family: "JetBrains Mono" },
  unbounded: { label: "Wide", family: "Unbounded" },
} as const;
export type PageFontId = keyof typeof pageFonts;

export type ButtonStyle = "fill" | "outline" | "soft" | "shadow" | "glass";
export type ButtonShape = "square" | "rounded" | "pill";

export type ThemePalette = {
  background: string;
  surface: string; // soft, shadow and glass buttons
  text: string;
  mutedText: string;
  accent: string; // fill buttons, avatar
  accentText: string;
};

export type PageThemePreset = {
  id: string;
  name: string;
  palette: ThemePalette;
  background: PageBackground;
  buttonStyle: ButtonStyle;
  buttonShape: ButtonShape;
  fontId: PageFontId;
  glassAlpha?: number; // surface opacity for glass buttons
};

export const pageThemes = [
  {
    id: "paper", name: "Paper", fontId: "schibsted", buttonStyle: "outline", buttonShape: "rounded",
    background: { kind: "solid", color: "#f6f4ef" },
    palette: { background: "#f6f4ef", surface: "#ffffff", text: "#1b1b1b", mutedText: "#5e5a52", accent: "#1b1b1b", accentText: "#ffffff" },
  },
  {
    id: "ink", name: "Ink", fontId: "schibsted", buttonStyle: "soft", buttonShape: "rounded",
    background: { kind: "solid", color: "#111113" },
    palette: { background: "#111113", surface: "#26262b", text: "#f4f4f2", mutedText: "#a1a1a8", accent: "#ff6a45", accentText: "#111113" },
  },
  {
    id: "ember", name: "Ember", fontId: "archivo-black", buttonStyle: "fill", buttonShape: "pill",
    background: { kind: "solid", color: "#c4370f" },
    palette: { background: "#c4370f", surface: "#ffffff", text: "#ffffff", mutedText: "#fff1ec", accent: "#ffffff", accentText: "#2a1208" },
  },
  {
    id: "dune", name: "Dune", fontId: "young-serif", buttonStyle: "glass", buttonShape: "rounded", glassAlpha: 0.55,
    background: { kind: "gradient", from: "#f7debb", to: "#d98a5f", angle: 170 },
    palette: { background: "#efc49a", surface: "#ffffff", text: "#3a1f10", mutedText: "#4a2410", accent: "#7a3a1c", accentText: "#fff4e8" },
  },
  {
    id: "lagoon", name: "Lagoon", fontId: "space-grotesk", buttonStyle: "glass", buttonShape: "rounded", glassAlpha: 0.14,
    background: { kind: "gradient", from: "#11635f", to: "#0b2c4a", angle: 165 },
    palette: { background: "#0f4e5b", surface: "#ffffff", text: "#ffffff", mutedText: "#cdefea", accent: "#8ef0e0", accentText: "#0b2c4a" },
  },
  {
    id: "matcha", name: "Matcha", fontId: "young-serif", buttonStyle: "fill", buttonShape: "pill",
    background: { kind: "solid", color: "#dce7cc" },
    palette: { background: "#dce7cc", surface: "#ffffff", text: "#22361f", mutedText: "#3d5537", accent: "#2f4a2a", accentText: "#f2f7ea" },
  },
  {
    id: "pop", name: "Pop", fontId: "archivo-black", buttonStyle: "shadow", buttonShape: "rounded",
    background: { kind: "solid", color: "#ffe14d" },
    palette: { background: "#ffe14d", surface: "#ffffff", text: "#111111", mutedText: "#3b3410", accent: "#111111", accentText: "#ffffff" },
  },
  {
    id: "night", name: "Night", fontId: "space-grotesk", buttonStyle: "outline", buttonShape: "pill",
    background: { kind: "pattern", pattern: "dots", color: "#ffffff", base: "#14123a" },
    palette: { background: "#14123a", surface: "#ffffff", text: "#ffffff", mutedText: "#c9c4f0", accent: "#b9a7ff", accentText: "#14123a" },
  },
  {
    id: "blush", name: "Blush", fontId: "young-serif", buttonStyle: "soft", buttonShape: "rounded",
    background: { kind: "solid", color: "#fbe4e9" },
    palette: { background: "#fbe4e9", surface: "#ffffff", text: "#5a2233", mutedText: "#7a3a4c", accent: "#a8325a", accentText: "#ffffff" },
  },
  {
    id: "mono", name: "Mono", fontId: "jetbrains-mono", buttonStyle: "fill", buttonShape: "square",
    background: { kind: "solid", color: "#ffffff" },
    palette: { background: "#ffffff", surface: "#ffffff", text: "#000000", mutedText: "#4a4a4a", accent: "#000000", accentText: "#ffffff" },
  },
  {
    id: "riso", name: "Riso", fontId: "space-grotesk", buttonStyle: "fill", buttonShape: "square",
    background: { kind: "pattern", pattern: "dots", color: "#2b59c3", base: "#f4eee2" },
    palette: { background: "#f4eee2", surface: "#ffffff", text: "#1e2f66", mutedText: "#3a4a7a", accent: "#2b59c3", accentText: "#ffffff" },
  },
  {
    id: "chrome", name: "Chrome", fontId: "unbounded", buttonStyle: "glass", buttonShape: "pill", glassAlpha: 0.6,
    background: { kind: "gradient", from: "#f5f6f8", to: "#a9aeb7", angle: 160 },
    palette: { background: "#d5d8dd", surface: "#ffffff", text: "#15171b", mutedText: "#3a3d44", accent: "#15171b", accentText: "#ffffff" },
  },
] as const satisfies readonly PageThemePreset[];

export type PageThemeId = (typeof pageThemes)[number]["id"];
export const defaultPageThemeId: PageThemeId = "paper";

export function getPageTheme(id: string): PageThemePreset {
  return pageThemes.find((t) => t.id === id) ?? pageThemes[0];
}

/** Opaque colours text can sit on: each gradient end, or a pattern's base. */
export function backgroundStops(bg: PageBackground, fallback: string): string[] {
  switch (bg.kind) {
    case "solid": return [bg.color];
    case "gradient": return [bg.from, bg.to];
    case "mesh":
    case "animated": return bg.colors;
    case "pattern": return [bg.base];
    case "image": return [fallback];
  }
}

export type ContrastIssue = { pair: string; ratio: number };

/** Every text/background pair a Page shows, measured against WCAG AA (4.5:1). */
export function checkPageContrast(theme: Pick<PageThemePreset, "palette" | "background" | "buttonStyle" | "glassAlpha">): ContrastIssue[] {
  const { palette: p } = theme;
  const stops = backgroundStops(theme.background, p.background);
  const pairs: [string, string, string][] = [];
  for (const s of stops) {
    pairs.push(["text on background", p.text, s], ["muted text on background", p.mutedText, s]);
    if (theme.buttonStyle === "outline") pairs.push(["outline button", p.text, s]);
    if (theme.buttonStyle === "glass") pairs.push(["glass button", p.text, blend(p.surface, s, theme.glassAlpha ?? 0.5)]);
  }
  if (theme.buttonStyle === "fill") pairs.push(["fill button", p.accentText, p.accent]);
  if (theme.buttonStyle === "soft" || theme.buttonStyle === "shadow") pairs.push(["button", p.text, p.surface]);
  pairs.push(["avatar initials", p.accentText, p.accent]);
  return pairs
    .map(([pair, fg, bg]) => ({ pair, ratio: Math.round(contrast(fg, bg) * 100) / 100 }))
    .filter((r) => r.ratio < AA_TEXT);
}

/** The preset with a document's overrides applied: what visitors actually see. */
export function effectiveTheme(doc: PageDocument): PageThemePreset & { avatarShape: "circle" | "rounded" | "square" | "hidden" } {
  const base = getPageTheme(doc.theme.baseThemeId);
  const o = doc.theme.overrides ?? {};
  return {
    ...base,
    palette: { ...base.palette, ...(o.palette?.light ?? {}) },
    background: o.background ?? base.background,
    buttonStyle: o.buttonStyle ?? base.buttonStyle,
    buttonShape: o.buttonShape ?? base.buttonShape,
    fontId: o.fontId && o.fontId in pageFonts ? (o.fontId as PageFontId) : base.fontId,
    avatarShape: o.avatarShape ?? "circle",
  };
}
