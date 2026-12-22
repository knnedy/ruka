import type { CSSProperties } from "react";
import type { PageBackground } from "./document";
import type { ButtonShape, ButtonStyle, ThemeFinish, ThemePalette } from "./themes";

export const SHAPE_RADIUS: Record<ButtonShape, number> = { square: 0, rounded: 14, pill: 999 };

function hexA(hex: string, alpha: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${alpha})`;
}

/** CSS for a Page background. Image URLs come from the resolved uploads. */
export function backgroundStyle(bg: PageBackground, images: Record<string, string>): CSSProperties {
  switch (bg.kind) {
    case "solid":
      return { background: bg.color };
    case "gradient":
      return { background: `linear-gradient(${bg.angle}deg, ${bg.from}, ${bg.to})` };
    case "mesh": {
      const spots = ["20% 15%", "85% 20%", "15% 85%", "80% 80%", "50% 50%"];
      return { background: [...bg.colors.slice(1).map((c, i) => `radial-gradient(circle at ${spots[i]}, ${c} 0, transparent 55%)`), bg.colors[0]].join(", ") };
    }
    case "pattern": {
      const c = hexA(bg.color, bg.pattern === "grain" ? 0.08 : 0.18);
      const layer = {
        dots: `radial-gradient(${c} 1.2px, transparent 1.6px) 0 0 / 14px 14px`,
        grid: `linear-gradient(${c} 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, ${c} 1px, transparent 1px) 0 0 / 24px 24px`,
        grain: `repeating-radial-gradient(circle at 17% 32%, ${c} 0 1px, transparent 1px 3px)`,
        waves: `repeating-radial-gradient(circle at 0 100%, transparent 0 18px, ${c} 18px 20px)`,
      }[bg.pattern];
      return { background: `${layer}, ${bg.base}` };
    }
    case "image": {
      const url = images[bg.uploadId];
      const overlay = hexA(bg.overlay, bg.overlayOpacity);
      return url ? { background: `linear-gradient(${overlay}, ${overlay}), url("${url}") center / cover no-repeat`, backgroundAttachment: "fixed" } : { background: bg.overlay };
    }
    case "animated":
      return { background: `linear-gradient(120deg, ${bg.colors.join(", ")}, ${bg.colors[0]})`, backgroundSize: "300% 300%" };
  }
}

/** Button colours and borders for a style, matching what checkPageContrast measures. */
export function buttonStyle(style: ButtonStyle, shape: ButtonShape, p: ThemePalette, glassAlpha = 0.5, finish: ThemeFinish["button"] = {}): CSSProperties {
  const base: CSSProperties = {
    borderRadius: SHAPE_RADIUS[shape],
    fontWeight: finish.weight,
    letterSpacing: finish.tracking ? `${finish.tracking}em` : undefined,
    textTransform: finish.upper ? "uppercase" : undefined,
    fontSize: finish.upper ? "0.875em" : undefined,
  };
  const border = finish.border ?? 1.5;
  switch (style) {
    case "fill":
      return { ...base, background: p.accent, color: p.accentText };
    case "outline":
      return { ...base, background: "transparent", color: p.text, border: `${border}px solid ${p.text}` };
    case "shadow":
      return { ...base, background: p.surface, color: p.text, border: `2px solid ${p.text}`, boxShadow: `4px 4px 0 ${p.text}` };
    case "glass":
      return { ...base, background: hexA(p.surface, glassAlpha), color: p.text, border: `1px solid ${hexA(p.surface, Math.min(1, glassAlpha + 0.2))}`, backdropFilter: "blur(10px)" };
    case "soft":
      return { ...base, background: p.surface, color: p.text, boxShadow: "0 6px 18px -8px rgb(0 0 0 / 0.3)" };
  }
}

// Fine monochrome noise, tiled; drawn over the background at the preset's grain opacity.
export const GRAIN = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>")}")`;

/** CSS for the name and headings from a preset's title finish. */
export function titleStyle(family: string, title: ThemeFinish["title"] = {}): CSSProperties {
  return {
    fontFamily: family,
    fontWeight: title.weight ?? 700,
    letterSpacing: title.tracking !== undefined ? `${title.tracking}em` : undefined,
    textTransform: title.upper ? "uppercase" : undefined,
    fontStyle: title.italic ? "italic" : undefined,
  };
}
