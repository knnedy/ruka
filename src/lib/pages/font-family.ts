import type { PageFontId } from "./themes";

// CSS stacks for each Page font; the variables come from ./fonts (next/font).
export const pageFontFamily: Record<PageFontId, string> = {
  schibsted: "var(--page-font-schibsted), system-ui, sans-serif",
  "young-serif": "var(--page-font-young-serif), Georgia, serif",
  "archivo-black": "var(--page-font-archivo-black), system-ui, sans-serif",
  "space-grotesk": "var(--page-font-space-grotesk), system-ui, sans-serif",
  "jetbrains-mono": "var(--page-font-jetbrains-mono), ui-monospace, monospace",
  unbounded: "var(--page-font-unbounded), system-ui, sans-serif",
};
