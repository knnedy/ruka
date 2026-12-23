import { cn } from "cn";
import { qrSvg } from "@/lib/qr/svg";
import { DEFAULT_QR_STYLE, type QrStyle } from "@/lib/qr/style";

/** A QR code drawn from the same SVG the downloads use, so what you see is what prints. */
export function QrCode({ value, label, className, logo = true, style, image, framed = false }: {
  value: string; label?: string; className?: string; logo?: boolean; style?: QrStyle; image?: string | null; framed?: boolean;
}) {
  const s = style ?? { ...DEFAULT_QR_STYLE, middle: logo ? "ruka" : "none" };
  return (
    <span
      className={cn("block [&>svg]:block [&>svg]:h-auto [&>svg]:w-full", !framed && "overflow-hidden rounded-xl", className)}
      // The SVG is built by Ruka from escaped values only.
      dangerouslySetInnerHTML={{ __html: qrSvg(value, s, { image, framed, label }) }}
    />
  );
}
