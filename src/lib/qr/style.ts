import { z } from "zod";
import { contrast, luminance } from "@/lib/color/contrast";

const hexColor = z.string().regex(/^#[0-9a-f]{6}$/i, { error: "Use a 6-digit hex colour" }).transform((v) => v.toUpperCase());

export const QR_DOTS = ["round", "dot", "square"] as const;
export const QR_MIDDLE = ["ruka", "site", "logo", "none"] as const;
export type QrDots = (typeof QR_DOTS)[number];
export type QrMiddle = (typeof QR_MIDDLE)[number];
export const QR_CAPTION_MAX = 28;

// A Dynamic QR code's look, stored per Link. Static codes are never stored.
export const qrStyleSchema = z
  .object({
    foreground: hexColor.default("#17171A"),
    background: hexColor.default("#FFFFFF"),
    dots: z.enum(QR_DOTS).default("round"),
    middle: z.enum(QR_MIDDLE).default("ruka"),
    logoUploadId: z.uuid().nullable().default(null),
    caption: z.string().trim().max(QR_CAPTION_MAX, { error: `Keep it under ${QR_CAPTION_MAX} characters` }).default(""),
  })
  .refine((s) => s.middle !== "logo" || s.logoUploadId, { error: "Upload a logo first", path: ["logoUploadId"] });

export type QrStyle = z.infer<typeof qrStyleSchema>;
export const DEFAULT_QR_STYLE: QrStyle = qrStyleSchema.parse({});

/** A stored style, or the default when it's missing or no longer valid. */
export function readQrStyle(raw: unknown): QrStyle {
  const parsed = qrStyleSchema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : DEFAULT_QR_STYLE;
}

/** Colour pairs (code, background) that scan well and look good printed. */
export const QR_PRESETS: [string, string][] = [
  ["#17171A", "#FFFFFF"], ["#1F3D2B", "#FBF6EC"], ["#1E2A55", "#FFFFFF"], ["#7A2E12", "#FFF1E8"],
  ["#4A1D3F", "#FFFFFF"], ["#B8380F", "#FFFFFF"], ["#0F4C5C", "#EEF6F5"],
];

/** Whether the colours alone will scan: dark code on a light background with enough contrast. */
export function colourCheck(style: Pick<QrStyle, "foreground" | "background">): { ok: boolean; ratio: number; message: string } {
  const ratio = contrast(style.foreground, style.background);
  if (luminance(style.foreground) >= luminance(style.background)) {
    return { ok: false, ratio, message: "Light code on a dark background doesn't scan on many phones. Swap the colours." };
  }
  if (ratio < 4.5) return { ok: false, ratio, message: `Too little contrast (${ratio.toFixed(1)}:1). Pick a darker code or a lighter background.` };
  return { ok: true, ratio, message: `Contrast ${ratio.toFixed(1)}:1` };
}
