import { AA_TEXT, blend, contrast } from "@/lib/color/contrast";
import type { PageBackground, PageDocument } from "./document";

// Registries the Page document's `baseThemeId` and `fontId` are checked against.
export const pageFonts = {
  schibsted: { label: "Grotesk", family: "Schibsted Grotesk" },
  "space-grotesk": { label: "Space", family: "Space Grotesk" },
  syne: { label: "Display", family: "Syne" },
  fredoka: { label: "Rounded", family: "Fredoka" },
  unbounded: { label: "Wide", family: "Unbounded" },
  "archivo-black": { label: "Heavy", family: "Archivo Black" },
  anton: { label: "Condensed", family: "Anton" },
  "instrument-serif": { label: "Elegant", family: "Instrument Serif" },
  fraunces: { label: "Soft serif", family: "Fraunces" },
  "young-serif": { label: "Serif", family: "Young Serif" },
  bodoni: { label: "Fashion", family: "Bodoni Moda" },
  "jetbrains-mono": { label: "Mono", family: "JetBrains Mono" },
  pixelify: { label: "Pixel", family: "Pixelify Sans" },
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

/** How a preset finishes its type and buttons. Only presets set these; overrides don't. */
export type ThemeFinish = {
  mood: "light" | "dark" | "colour";
  titleFontId?: PageFontId; // the name and headings; body text uses fontId
  title?: { weight?: number; tracking?: number; upper?: boolean; italic?: boolean; scale?: number };
  button?: { align?: "center" | "left"; upper?: boolean; tracking?: number; weight?: number; border?: number; tile?: false }; // tile: false drops the white icon tile
  grain?: number; // opacity of a fine noise texture
  glow?: string; // a soft light behind the profile
  avatarRing?: boolean;
};

export type PageThemePreset = ThemeFinish & {
  id: string;
  name: string;
  palette: ThemePalette;
  background: PageBackground;
  buttonStyle: ButtonStyle;
  buttonShape: ButtonShape;
  fontId: PageFontId;
  glassAlpha?: number; // surface opacity for glass buttons
};

const W = "#ffffff";

export const pageThemes = [
  // Light
  {
    id: "paper", name: "Paper", mood: "light", fontId: "schibsted", titleFontId: "instrument-serif", title: { scale: 1.4, tracking: -0.01 },
    buttonStyle: "outline", buttonShape: "rounded", button: { align: "left", border: 1, weight: 500 }, grain: 0.07,
    background: { kind: "solid", color: "#f2f0eb" },
    palette: { background: "#f2f0eb", surface: W, text: "#191817", mutedText: "#57544e", accent: "#191817", accentText: W },
  },
  {
    id: "editorial", name: "Editorial", mood: "light", fontId: "schibsted", titleFontId: "bodoni", title: { weight: 500, upper: true, tracking: 0.06, scale: 1.05 },
    buttonStyle: "outline", buttonShape: "square", button: { align: "left", upper: true, tracking: 0.08, weight: 600, border: 1, tile: false },
    background: { kind: "solid", color: "#fbfaf7" },
    palette: { background: "#fbfaf7", surface: W, text: "#111111", mutedText: "#55534f", accent: "#111111", accentText: W },
  },
  {
    id: "mono", name: "Mono", mood: "light", fontId: "jetbrains-mono", title: { weight: 700, upper: true, tracking: 0.02, scale: 0.85 },
    buttonStyle: "fill", buttonShape: "square", button: { align: "left", upper: true, tracking: 0.06, weight: 600, tile: false },
    background: { kind: "pattern", pattern: "grid", color: "#8a8a8a", base: "#ffffff" },
    palette: { background: W, surface: W, text: "#000000", mutedText: "#4a4a4a", accent: "#000000", accentText: W },
  },
  {
    id: "blush", name: "Blush", mood: "light", fontId: "schibsted", titleFontId: "instrument-serif", title: { italic: true, scale: 1.5, tracking: -0.01 },
    buttonStyle: "soft", buttonShape: "pill", grain: 0.06, glow: W,
    background: { kind: "gradient", from: "#fdeef1", to: "#f7d3dc", angle: 180 },
    palette: { background: "#fbe2e8", surface: W, text: "#4b1a29", mutedText: "#7a3448", accent: "#a92a57", accentText: W },
  },
  {
    id: "matcha", name: "Matcha", mood: "light", fontId: "schibsted", titleFontId: "fraunces", title: { weight: 500, scale: 1.2, tracking: -0.02 },
    buttonStyle: "fill", buttonShape: "pill", button: { weight: 600 }, grain: 0.05,
    background: { kind: "solid", color: "#e3e9d5" },
    palette: { background: "#e3e9d5", surface: W, text: "#1e321c", mutedText: "#3d5537", accent: "#2d4829", accentText: "#f1f6e8" },
  },
  {
    id: "dune", name: "Dune", mood: "light", fontId: "schibsted", titleFontId: "fraunces", title: { weight: 600, italic: true, scale: 1.25, tracking: -0.02 },
    buttonStyle: "glass", buttonShape: "rounded", glassAlpha: 0.5, grain: 0.09,
    background: { kind: "gradient", from: "#f7e6cf", to: "#e2aa7e", angle: 175 },
    palette: { background: "#efc9a4", surface: W, text: "#3a1d0d", mutedText: "#5a2e15", accent: "#7a3a1c", accentText: "#fff4e8" },
  },
  {
    id: "sunset", name: "Sunset", mood: "light", fontId: "schibsted", titleFontId: "fraunces", title: { weight: 700, scale: 1.3, tracking: -0.03 },
    buttonStyle: "glass", buttonShape: "pill", glassAlpha: 0.55, grain: 0.08, button: { weight: 600 },
    background: { kind: "mesh", colors: ["#ffd7bf", "#ff9f87", "#ffc39a", "#ffb3c1"] },
    palette: { background: "#ffc6a8", surface: W, text: "#351009", mutedText: "#5b1f14", accent: "#5b1f14", accentText: "#ffeadf" },
  },
  {
    id: "lavender", name: "Lavender", mood: "light", fontId: "space-grotesk", titleFontId: "syne", title: { weight: 700, scale: 1.15, tracking: -0.03 },
    buttonStyle: "fill", buttonShape: "pill", button: { weight: 600 }, glow: W,
    background: { kind: "gradient", from: "#efeafd", to: "#ddd3fa", angle: 180 },
    palette: { background: "#e6dffb", surface: W, text: "#221848", mutedText: "#4a3f78", accent: "#35266f", accentText: W },
  },
  {
    id: "chrome", name: "Chrome", mood: "light", fontId: "space-grotesk", titleFontId: "unbounded", title: { weight: 700, scale: 1, tracking: -0.02 },
    buttonStyle: "glass", buttonShape: "pill", glassAlpha: 0.6, button: { weight: 600 },
    background: { kind: "gradient", from: "#f7f8fa", to: "#a9aeb7", angle: 165 },
    palette: { background: "#d5d8dd", surface: W, text: "#14161a", mutedText: "#383b42", accent: "#14161a", accentText: W },
  },
  {
    id: "riso", name: "Riso", mood: "light", fontId: "space-grotesk", title: { weight: 700, scale: 1.15, tracking: -0.03 },
    buttonStyle: "fill", buttonShape: "square", button: { align: "left", weight: 600 }, grain: 0.12,
    background: { kind: "pattern", pattern: "dots", color: "#2b59c3", base: "#f3ecdd" },
    palette: { background: "#f3ecdd", surface: W, text: "#1d2d63", mutedText: "#394a7c", accent: "#2650b8", accentText: W },
  },
  // Dark
  {
    id: "ink", name: "Ink", mood: "dark", fontId: "schibsted", title: { weight: 700, tracking: -0.03 },
    buttonStyle: "soft", buttonShape: "rounded", button: { align: "left", weight: 600 }, grain: 0.05, glow: "#ff5a36", avatarRing: true,
    background: { kind: "solid", color: "#0b0b0d" },
    palette: { background: "#0b0b0d", surface: "#1b1b20", text: "#f5f5f3", mutedText: "#a3a3ab", accent: "#ff5a36", accentText: "#0b0b0d" },
  },
  {
    id: "noir", name: "Noir", mood: "dark", fontId: "schibsted", titleFontId: "bodoni", title: { italic: true, weight: 500, scale: 1.35, tracking: -0.01 },
    buttonStyle: "outline", buttonShape: "rounded", button: { border: 1, weight: 500, tile: false }, grain: 0.08,
    background: { kind: "gradient", from: "#1d1d20", to: "#050505", angle: 180 },
    palette: { background: "#111113", surface: "#1d1d20", text: "#f3f0ea", mutedText: "#aaa59c", accent: "#f3f0ea", accentText: "#111113" },
  },
  {
    id: "night", name: "Night", mood: "dark", fontId: "space-grotesk", titleFontId: "syne", title: { weight: 700, scale: 1, tracking: -0.03 },
    buttonStyle: "outline", buttonShape: "pill", button: { weight: 600 }, glow: "#7b88ff",
    background: { kind: "pattern", pattern: "dots", color: "#ffffff", base: "#0d0f30" },
    palette: { background: "#0d0f30", surface: W, text: W, mutedText: "#c3c6ef", accent: "#aab4ff", accentText: "#0d0f30" },
  },
  {
    id: "aurora", name: "Aurora", mood: "dark", fontId: "space-grotesk", titleFontId: "syne", title: { weight: 700, scale: 1, tracking: -0.03 },
    buttonStyle: "glass", buttonShape: "rounded", glassAlpha: 0.1, button: { weight: 600 }, grain: 0.06,
    background: { kind: "mesh", colors: ["#050816", "#0d6e55", "#2b2370", "#0a4766"] },
    palette: { background: "#071026", surface: W, text: W, mutedText: "#e2ecf3", accent: "#6cf2c4", accentText: "#050816" },
  },
  {
    id: "lagoon", name: "Lagoon", mood: "dark", fontId: "space-grotesk", title: { weight: 700, scale: 1.1, tracking: -0.03 },
    buttonStyle: "glass", buttonShape: "rounded", glassAlpha: 0.13, button: { weight: 600 }, grain: 0.05,
    background: { kind: "mesh", colors: ["#0a3a49", "#106a66", "#0b2a4f", "#117068"] },
    palette: { background: "#0f4e5b", surface: W, text: W, mutedText: "#cdeee8", accent: "#7ff0dd", accentText: "#06262e" },
  },
  {
    id: "forest", name: "Forest", mood: "dark", fontId: "schibsted", titleFontId: "fraunces", title: { weight: 500, scale: 1.25, tracking: -0.02 },
    buttonStyle: "soft", buttonShape: "pill", button: { weight: 600 }, grain: 0.07, glow: "#e8c37a", avatarRing: true,
    background: { kind: "solid", color: "#0f241a" },
    palette: { background: "#0f241a", surface: "#1a3627", text: "#f1ede2", mutedText: "#b6c3b2", accent: "#e8c37a", accentText: "#0f241a" },
  },
  {
    id: "terminal", name: "Terminal", mood: "dark", fontId: "jetbrains-mono", title: { weight: 700, scale: 0.85 },
    buttonStyle: "outline", buttonShape: "square", button: { align: "left", border: 1, weight: 500, tile: false },
    background: { kind: "pattern", pattern: "grid", color: "#3dff8f", base: "#070b08" },
    palette: { background: "#070b08", surface: "#0f1a12", text: "#4dff97", mutedText: "#92d8aa", accent: "#4dff97", accentText: "#070b08" },
  },
  {
    id: "arcade", name: "Arcade", mood: "dark", fontId: "pixelify", title: { weight: 700, scale: 1.1 },
    buttonStyle: "shadow", buttonShape: "square", button: { upper: true, tracking: 0.04, weight: 600, tile: false },
    background: { kind: "pattern", pattern: "grid", color: "#ff4fa3", base: "#130b2c" },
    palette: { background: "#130b2c", surface: "#211449", text: "#ffe94d", mutedText: "#d2c6f5", accent: "#ff4fa3", accentText: "#130b2c" },
  },
  // Colourful
  {
    id: "ember", name: "Ember", mood: "colour", fontId: "schibsted", titleFontId: "anton", title: { upper: true, scale: 1.7, tracking: 0.005 },
    buttonStyle: "fill", buttonShape: "pill", button: { upper: true, tracking: 0.05, weight: 700 }, grain: 0.1,
    background: { kind: "mesh", colors: ["#ff5a1f", "#ff8a3d", "#ff3b2f", "#ff7a2a"] },
    palette: { background: "#ff6326", surface: W, text: "#1c0903", mutedText: "#3d1406", accent: "#1c0903", accentText: "#ffe7da" },
  },
  {
    id: "pop", name: "Pop", mood: "colour", fontId: "space-grotesk", titleFontId: "archivo-black", title: { upper: true, scale: 1.15, tracking: -0.01 },
    buttonStyle: "shadow", buttonShape: "rounded", button: { weight: 700 },
    background: { kind: "solid", color: "#ffe14d" },
    palette: { background: "#ffe14d", surface: W, text: "#111111", mutedText: "#3b3410", accent: "#111111", accentText: W },
  },
  {
    id: "citrus", name: "Citrus", mood: "colour", fontId: "space-grotesk", titleFontId: "syne", title: { weight: 700, scale: 1.05, tracking: -0.04 },
    buttonStyle: "fill", buttonShape: "pill", button: { weight: 700 },
    background: { kind: "solid", color: "#d9f24b" },
    palette: { background: "#d9f24b", surface: W, text: "#111309", mutedText: "#363b14", accent: "#111309", accentText: "#d9f24b" },
  },
  {
    id: "bubblegum", name: "Bubblegum", mood: "colour", fontId: "fredoka", title: { weight: 700, scale: 1.2, tracking: -0.01 },
    buttonStyle: "fill", buttonShape: "pill", button: { weight: 600 }, glow: W,
    background: { kind: "solid", color: "#ffc9e2" },
    palette: { background: "#ffc9e2", surface: W, text: "#46102b", mutedText: "#6e2246", accent: "#c8105c", accentText: W },
  },
  {
    id: "cobalt", name: "Cobalt", mood: "colour", fontId: "space-grotesk", titleFontId: "syne", title: { weight: 700, scale: 1.05, tracking: -0.03 },
    buttonStyle: "outline", buttonShape: "pill", button: { weight: 600 }, grain: 0.06,
    background: { kind: "solid", color: "#1f3bf5" },
    palette: { background: "#1f3bf5", surface: W, text: W, mutedText: "#dde2ff", accent: W, accentText: "#1f3bf5" },
  },
  {
    id: "poster", name: "Poster", mood: "colour", fontId: "space-grotesk", titleFontId: "anton", title: { upper: true, scale: 2, tracking: 0 },
    buttonStyle: "fill", buttonShape: "square", button: { align: "left", upper: true, tracking: 0.04, weight: 700 }, grain: 0.1,
    background: { kind: "solid", color: "#ece5d5" },
    palette: { background: "#ece5d5", surface: W, text: "#151311", mutedText: "#45403a", accent: "#bf2a15", accentText: W },
  },
] as const satisfies readonly PageThemePreset[];

export type PageThemeId = (typeof pageThemes)[number]["id"];
export const defaultPageThemeId: PageThemeId = "paper";

export function getPageTheme(id: string): PageThemePreset {
  return pageThemes.find((t) => t.id === id) ?? pageThemes[0];
}

export const themeMoods = [{ id: "all", label: "All" }, { id: "light", label: "Light" }, { id: "dark", label: "Dark" }, { id: "colour", label: "Colourful" }] as const;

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
export function effectiveTheme(doc: PageDocument): PageThemePreset & { titleFontId: PageFontId; avatarShape: "circle" | "rounded" | "square" | "hidden" } {
  const base = getPageTheme(doc.theme.baseThemeId);
  const o = doc.theme.overrides ?? {};
  const font = o.fontId && o.fontId in pageFonts ? (o.fontId as PageFontId) : undefined;
  return {
    ...base,
    palette: { ...base.palette, ...(o.palette?.light ?? {}) },
    background: o.background ?? base.background,
    buttonStyle: o.buttonStyle ?? base.buttonStyle,
    buttonShape: o.buttonShape ?? base.buttonShape,
    fontId: font ?? base.fontId,
    // A font picked by hand sets the name too, without the preset's italic.
    titleFontId: font ?? base.titleFontId ?? base.fontId,
    title: font ? { ...base.title, italic: false } : base.title,
    avatarShape: o.avatarShape ?? "circle",
  };
}
