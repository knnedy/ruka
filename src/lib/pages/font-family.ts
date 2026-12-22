import type { PageFontId } from "./themes";

// CSS stacks for each Page font; the variables come from ./fonts (next/font).
export const pageFontFamily: Record<PageFontId, string> = {
  schibsted: "var(--page-font-schibsted), system-ui, sans-serif",
  "young-serif": "var(--page-font-young-serif), Georgia, serif",
  "archivo-black": "var(--page-font-archivo-black), system-ui, sans-serif",
  "space-grotesk": "var(--page-font-space-grotesk), system-ui, sans-serif",
  "jetbrains-mono": "var(--page-font-jetbrains-mono), ui-monospace, monospace",
  unbounded: "var(--page-font-unbounded), system-ui, sans-serif",
  "instrument-serif": "var(--page-font-instrument-serif), Georgia, serif",
  fraunces: "var(--page-font-fraunces), Georgia, serif",
  syne: "var(--page-font-syne), system-ui, sans-serif",
  anton: "var(--page-font-anton), Impact, sans-serif",
  pixelify: "var(--page-font-pixelify), ui-monospace, monospace",
  fredoka: "var(--page-font-fredoka), system-ui, sans-serif",
  bodoni: "var(--page-font-bodoni), Didot, Georgia, serif",
};
