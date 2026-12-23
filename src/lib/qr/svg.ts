import { finderRadii, qrParts } from "./render";
import type { QrStyle } from "./style";

const escapeXml = (s: string) => s.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c] as string);

const RUKA_MARK = `<rect width="30" height="30" rx="9" fill="#f2542d"/><circle cx="8" cy="20" r="2.6" fill="#fff"/><path d="M8 20C10 9 20 7 23.5 18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M19.6 17.2 23.8 19.2l1.4-4.4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;

export type QrArtOptions = {
  /** The picture for the middle when the style uses the site icon or a logo; a URL or data URL. */
  image?: string | null;
  /** Draw the background card with rounded corners and the caption under the code. */
  framed?: boolean;
  label?: string;
};

/** A complete, standalone SVG of a styled QR code: what the page shows and what downloads contain. */
export function qrSvg(text: string, style: QrStyle, { image = null, framed = true, label }: QrArtOptions = {}): string {
  const wantsImage = style.middle === "site" || style.middle === "logo";
  const middle = style.middle === "none" || (wantsImage && !image) ? (style.middle === "none" ? "none" : "ruka") : style.middle;
  const qr = qrParts(text, { logo: middle !== "none", dots: style.dots });
  const fg = style.foreground, bg = style.background;
  const box = qr.size + qr.margin * 2;
  const caption = framed ? style.caption.trim() : "";
  const capH = caption ? Math.round(box * 0.17 * 10) / 10 : 0;
  // Two modules of padding plus the two-module margin make the four-module quiet zone the standard asks for.
  const pad = framed ? 2 : 0;
  const w = box + pad * 2, h = box + pad * 2 + capH;
  const [r0, r1, r2] = finderRadii(style.dots);
  const finders = qr.finders.map(([x, y]) => `<rect x="${x}" y="${y}" width="7" height="7" rx="${r0}" fill="${fg}"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="${r1}" fill="${bg}"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="${r2}" fill="${fg}"/>`).join("");
  let logo = "";
  if (qr.logo && middle !== "none") {
    const s = qr.logo.size - 1;
    logo = middle === "ruka" || !image
      ? `<g transform="translate(${qr.logo.x + 0.5} ${qr.logo.y + 0.5}) scale(${s / 30})">${RUKA_MARK}</g>`
      : `<rect x="${qr.logo.x + 0.25}" y="${qr.logo.y + 0.25}" width="${s + 0.5}" height="${s + 0.5}" rx="${s * 0.28}" fill="#fff"/><image href="${escapeXml(image)}" x="${qr.logo.x + 0.75}" y="${qr.logo.y + 0.75}" width="${s - 0.5}" height="${s - 0.5}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  const text_ = caption
    // Its own clipped strip, so a missing font or a long caption can never cover the code.
    ? `<svg x="0" y="${pad + box}" width="${w}" height="${capH}" overflow="hidden"><text x="${w / 2}" y="${capH * 0.62}" text-anchor="middle" font-family="'Schibsted Grotesk',system-ui,-apple-system,'Segoe UI',sans-serif" font-weight="700" font-size="${(capH * 0.62).toFixed(2)}" fill="${fg}">${escapeXml(caption)}</text></svg>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeXml(label ?? `QR code for ${text}`)}" shape-rendering="${style.dots === "square" ? "crispEdges" : "geometricPrecision"}">`
    + `<rect width="${w}" height="${h}" rx="${framed ? 2.2 : 0}" fill="${bg}"/>`
    + `<g transform="translate(${pad} ${pad})"><path d="${qr.dots}" fill="${fg}"/>${finders}${logo}</g>${text_}</svg>`;
}
