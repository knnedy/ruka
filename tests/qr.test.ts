import jsQR from "jsqr";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { qrParts } from "@/lib/qr/render";
import { staticTarget } from "@/lib/qr/static";
import { colourCheck, DEFAULT_QR_STYLE, qrStyleSchema, readQrStyle } from "@/lib/qr/style";
import { qrSvg } from "@/lib/qr/svg";
import { recordClick } from "@/server/services/analytics";
import { createLink } from "@/server/services/links";
import { getQrCode, listQrCodes, saveQrStyle } from "@/server/services/qr";
import { resolveRedirect } from "@/server/services/redirects";
import { uploadImage } from "@/server/services/uploads";
import { createMember } from "./support/factories";
import { visit } from "./support/requests";

const NOW = new Date("2027-03-10T15:00:00Z");
const daysAgo = (n: number) => new Date(Date.UTC(2027, 2, 10 - n, 12));

describe("QR code style", () => {
  it("fills in defaults, keeps colours in one case and needs an upload for a logo", () => {
    expect(qrStyleSchema.parse({ foreground: "#1f3d2b" })).toMatchObject({ foreground: "#1F3D2B", background: "#FFFFFF", dots: "round", middle: "ruka", caption: "" });
    expect(qrStyleSchema.safeParse({ middle: "logo" }).success).toBe(false);
    expect(qrStyleSchema.safeParse({ caption: "x".repeat(29) }).success).toBe(false);
    expect(readQrStyle({ foreground: "red" })).toEqual(DEFAULT_QR_STYLE);
    expect(readQrStyle(null)).toEqual(DEFAULT_QR_STYLE);
  });

  it("warns about colours phones can't read", () => {
    expect(colourCheck({ foreground: "#17171A", background: "#FFFFFF" }).ok).toBe(true);
    expect(colourCheck({ foreground: "#F4A38A", background: "#FFFFFF" }).message).toMatch(/Too little contrast/);
    expect(colourCheck({ foreground: "#FFFFFF", background: "#17171A" }).message).toMatch(/Light code on a dark background/);
  });

  it("draws one standalone SVG with the caption escaped and the chosen dots", () => {
    const style = { ...DEFAULT_QR_STYLE, caption: `Fish & "chips" <now>` };
    const svg = qrSvg("https://ruka.to/menu?qr=1", style);
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
    expect(svg).toContain("Fish &amp; &quot;chips&quot; &lt;now&gt;");
    expect(svg).not.toContain("<now>");
    expect(qrSvg("https://ruka.to/menu", style, { framed: false })).not.toContain("<text");
    const round = qrParts("https://ruka.to/menu").dots, square = qrParts("https://ruka.to/menu", { dots: "square" }).dots;
    expect(square).not.toEqual(round);
    expect(square).toMatch(/h1v1h-1z/);
  });

  it("draws codes phones can read, in every dot style, small and print-sized", async () => {
    const text = "https://ruka.to/menu-winter?qr=1";
    for (const dots of ["round", "dot", "square"] as const) {
      const svg = Buffer.from(qrSvg(text, { ...DEFAULT_QR_STYLE, dots, foreground: "#1F3D2B", background: "#FBF6EC", caption: "Scan for the menu" }));
      for (const width of [2048, 240]) {
        // Drawn at full size like a download, then read at camera size: phones never see a 2048px image.
        const viewWidth = Number(svg.toString().match(/viewBox="0 0 ([\d.]+)/)?.[1]);
        const drawn = await sharp(svg, { density: (72 * width) / viewWidth }).resize({ width }).png().toBuffer();
        const { data, info } = await sharp(drawn).resize({ width: Math.min(width, 600) }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
        expect(jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data, `${dots} at ${width}px`).toBe(text);
      }
    }
  }, 30000);

  it("falls back to the Ruka mark when the picture for the middle is missing", () => {
    const site = { ...DEFAULT_QR_STYLE, middle: "site" as const };
    expect(qrSvg("https://ruka.to/a", site)).not.toContain("<image");
    expect(qrSvg("https://ruka.to/a", site, { image: "/api/favicon?host=a.com&x=1" })).toContain('<image href="/api/favicon?host=a.com&amp;x=1"');
    expect(qrSvg("https://ruka.to/a", { ...DEFAULT_QR_STYLE, middle: "none" })).not.toContain("#f2542d");
  });
});

describe("Static QR code address", () => {
  it("accepts web addresses and adds https when it's missing", () => {
    expect(staticTarget("example.com/menu")).toBe("https://example.com/menu");
    expect(staticTarget(" http://cafe.co.ke ")).toBe("http://cafe.co.ke/");
    expect(staticTarget("not an address")).toBeNull();
    expect(staticTarget("javascript:alert(1)")).toBeNull();
    expect(staticTarget("localhost")).toBeNull();
  });
});

describe("QR codes", () => {
  it("lists styled and scanned Links with their scans, leaving the rest out", async () => {
    const { actor } = await createMember();
    const menu = await createLink(actor, { destination: "https://cafe-site.com/menu", slug: "qr-menu" });
    const styled = await createLink(actor, { destination: "https://shop-site.com/", slug: "qr-styled" });
    await createLink(actor, { destination: "https://shop-site.com/plain", slug: "qr-plain" });
    await saveQrStyle(actor, styled.id, { foreground: "#1e2a55", caption: "Scan me" });
    const outcome = await resolveRedirect({ host: "ruka.test", slug: "qr-menu" });
    if (outcome.kind !== "redirect") throw new Error("expected a redirect");
    await recordClick({ link: outcome.link, request: visit({ path: "/qr-menu?qr=1" }), occurredAt: daysAgo(1) });
    await recordClick({ link: outcome.link, request: visit({ path: "/qr-menu?qr=1", ip: "198.51.100.4" }), occurredAt: daysAgo(2) });
    await recordClick({ link: outcome.link, request: visit({ path: "/qr-menu" }), occurredAt: daysAgo(1) });

    const list = await listQrCodes(actor, "7d", NOW);
    expect(list.codes.map((c) => [c.slug, c.scans, c.styled])).toEqual([["qr-menu", 2, false], ["qr-styled", 0, true]]);
    expect(list.totals.scans).toBe(2);
    expect(list.codes[0].trend).toHaveLength(7);
    expect(list.codes[0].lastScanAt?.toISOString()).toBe(daysAgo(1).toISOString());
    expect(list.codes[1].style).toMatchObject({ foreground: "#1E2A55", caption: "Scan me" });
    expect((await getQrCode(actor, menu.id)).style).toEqual(DEFAULT_QR_STYLE);
  });

  it("only takes the Workspace's own Links and uploads", async () => {
    const { actor } = await createMember();
    const stranger = await createMember();
    const theirs = await createLink(stranger.actor, { destination: "https://shop-site.com/", slug: "qr-theirs" });
    const mine = await createLink(actor, { destination: "https://shop-site.com/", slug: "qr-mine" });
    await expect(saveQrStyle(actor, theirs.id, {})).rejects.toMatchObject({ code: "not_found" });
    await expect(saveQrStyle(actor, mine.id, { foreground: "nope" })).rejects.toMatchObject({ code: "invalid" });

    const png = await sharp({ create: { width: 64, height: 64, channels: 3, background: "#d43c14" } }).png().toBuffer();
    const logo = await uploadImage(stranger.actor, { purpose: "qr_logo", file: { type: "image/png", size: png.length, bytes: png } });
    await expect(saveQrStyle(actor, mine.id, { middle: "logo", logoUploadId: logo.id })).rejects.toMatchObject({ message: "That logo isn't one of your uploads." });
    const own = await uploadImage(actor, { purpose: "qr_logo", file: { type: "image/png", size: png.length, bytes: png } });
    await saveQrStyle(actor, mine.id, { middle: "logo", logoUploadId: own.id });
    expect((await getQrCode(actor, mine.id)).logoUrl).toBe(own.url);
    expect((await listQrCodes(stranger.actor, "30d", NOW)).codes).toHaveLength(0);
  });
});
