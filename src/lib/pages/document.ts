import { z } from "zod";
import { pageFonts, pageThemes } from "./themes";

// The Page document: the editor writes it as a draft; Publish copies it to the live snapshot.
const hex = z.string().regex(/^#[0-9a-f]{6}$/i, { error: "Use a 6-digit hex colour" });
const uploadId = z.uuid();
const when = z.iso.datetime({ offset: true }).nullable().default(null);

const palette = z.object({
  background: hex,
  surface: hex,
  text: hex,
  mutedText: hex,
  accent: hex,
  accentText: hex,
});

export const pageBackgroundSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("solid"), color: hex }),
  z.object({ kind: z.literal("gradient"), from: hex, to: hex, angle: z.int().min(0).max(360) }),
  z.object({ kind: z.literal("mesh"), colors: z.array(hex).min(2).max(5) }),
  z.object({
    kind: z.literal("image"),
    uploadId,
    blur: z.int().min(0).max(40).default(0),
    overlay: hex.default("#000000"),
    overlayOpacity: z.number().min(0).max(1).default(0),
  }),
  z.object({
    kind: z.literal("pattern"),
    pattern: z.enum(["dots", "grid", "grain", "waves"]),
    color: hex,
    base: hex,
  }),
  z.object({ kind: z.literal("animated"), colors: z.array(hex).min(2).max(4) }),
]);

const themeIds = new Set<string>(pageThemes.map((t) => t.id));

// Theme and font IDs must exist in the registries in ./themes (docs/design-system.md).
export const pageThemeSchema = z.object({
  baseThemeId: z.string().refine((id) => themeIds.has(id), { error: "Unknown theme" }),
  colorScheme: z.enum(["system", "light", "dark"]).default("system"),
  overrides: z
    .object({
      palette: z.object({ light: palette.partial(), dark: palette.partial() }).partial(),
      background: pageBackgroundSchema,
      buttonStyle: z.enum(["fill", "outline", "soft", "shadow", "glass"]),
      buttonShape: z.enum(["square", "rounded", "pill"]),
      fontId: z.string().refine((id) => id in pageFonts, { error: "Unknown font" }),
      avatarShape: z.enum(["circle", "rounded", "square", "hidden"]),
      motion: z.enum(["full", "subtle", "none"]),
    })
    .partial()
    .default({}),
});

const blockBase = {
  id: z.uuid(),
  hidden: z.boolean().default(false),
  featured: z.boolean().default(false),
  sensitive: z.boolean().default(false),
  showFrom: when,
  hideAfter: when,
  // Tile size in the grid layout; "auto" picks one from the Block type (lib/pages/layout).
  size: z.enum(["auto", "small", "wide", "large"]).default("auto"),
};

export const socialPlatforms = [
  "instagram",
  "tiktok",
  "youtube",
  "x",
  "threads",
  "bluesky",
  "facebook",
  "linkedin",
  "github",
  "twitch",
  "discord",
  "spotify",
  "email",
  "website",
] as const;

export const blockSchema = z
  .discriminatedUnion("type", [
    // Link button Blocks always point at a Ruka Link, never a raw URL (ADR 0003).
    z.object({
      ...blockBase,
      type: z.literal("link"),
      linkId: z.uuid(),
      label: z.string().trim().min(1).max(120),
      thumbnailUploadId: uploadId.nullable().default(null),
    }),
    z.object({ ...blockBase, type: z.literal("heading"), text: z.string().trim().min(1).max(120) }),
    z.object({ ...blockBase, type: z.literal("text"), text: z.string().trim().min(1).max(1000) }),
    z.object({
      ...blockBase,
      type: z.literal("social"),
      items: z
        .array(z.object({ platform: z.enum(socialPlatforms), url: z.string().min(1).max(2048) }))
        .min(1)
        .max(20),
    }),
    z.object({
      ...blockBase,
      type: z.literal("embed"),
      provider: z.enum(["youtube", "spotify", "soundcloud"]),
      url: z.url({ protocol: /^https$/ }),
    }),
    z.object({
      ...blockBase,
      type: z.literal("image"),
      uploadId,
      alt: z.string().max(300).default(""),
      linkId: z.uuid().nullable().default(null),
    }),
  ])
  .refine((b) => !b.showFrom || !b.hideAfter || Date.parse(b.showFrom) < Date.parse(b.hideAfter), {
    error: "The Block must appear before it disappears",
    path: ["hideAfter"],
  });

export const pageDocumentSchema = z
  .object({
    profile: z.object({
      displayName: z.string().trim().max(80).default(""),
      bio: z.string().trim().max(300).default(""),
      avatarUploadId: uploadId.nullable().default(null),
      coverUploadId: uploadId.nullable().default(null),
    }),
    layout: z.enum(["list", "grid", "hero"]).default("list"),
    theme: pageThemeSchema,
    seo: z.object({
      title: z.string().trim().max(70).nullable().default(null),
      description: z.string().trim().max(200).nullable().default(null),
      imageUploadId: uploadId.nullable().default(null),
      indexable: z.boolean().default(true),
    }),
    showFooter: z.boolean().default(true),
    blocks: z.array(blockSchema).max(100).default([]),
  })
  .refine((d) => new Set(d.blocks.map((b) => b.id)).size === d.blocks.length, {
    error: "Block IDs must be unique",
    path: ["blocks"],
  });

export type PageBackground = z.infer<typeof pageBackgroundSchema>;
export type PageTheme = z.infer<typeof pageThemeSchema>;
export type Block = z.infer<typeof blockSchema>;
export type BlockSize = Block["size"];
export type PageDocument = z.infer<typeof pageDocumentSchema>;
