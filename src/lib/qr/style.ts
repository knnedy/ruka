import { z } from "zod";

const hexColor = z.string().regex(/^#[0-9a-f]{6}$/i, { error: "Use a 6-digit hex colour" });

// Dynamic QR code styling, stored per Link. Static codes are never stored.
export const qrStyleSchema = z.object({
  foreground: hexColor.default("#000000"),
  background: hexColor.default("#ffffff"),
  logoUploadId: z.uuid().nullable().default(null),
  errorCorrection: z.enum(["L", "M", "Q", "H"]).default("M"),
  margin: z.int().min(0).max(8).default(2),
});

export type QrStyle = z.infer<typeof qrStyleSchema>;
