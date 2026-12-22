import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fetchFavicon, iconCandidates } from "@/server/preview/favicon";

describe("finding a site's icon", () => {
  it("prefers touch icons and bigger PNGs, skips SVG, and falls back to /favicon.ico", () => {
    const html = `<link rel="icon" href="/small.png" sizes="16x16"><link rel="icon" type="image/svg+xml" href="/logo.svg">
      <link rel="apple-touch-icon" href="https://cdn.site.com/touch.png"><link rel="shortcut icon" href="/big.png" sizes="96x96">`;
    expect(iconCandidates(html, "https://site.com/")).toEqual([
      "https://cdn.site.com/touch.png",
      "https://site.com/big.png",
      "https://site.com/small.png",
      "https://site.com/favicon.ico",
    ]);
  });
});

describe("fetching an icon", () => {
  let server: Server;
  let host = "";
  let png: Buffer;
  let icoFile: Buffer;
  beforeAll(async () => {
    png = await sharp({ create: { width: 32, height: 32, channels: 4, background: "#d43c14" } }).png().toBuffer();
    // An ICO file holding one PNG entry, like most modern favicons.
    const ico = Buffer.alloc(22);
    ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4); ico[6] = 32; ico[7] = 32;
    ico.writeUInt32LE(png.length, 14); ico.writeUInt32LE(22, 18);
    icoFile = Buffer.concat([ico, png]);
    server = createServer((req, res) => {
      if (req.url === "/") return res.writeHead(200, { "content-type": "text/html" }).end(`<link rel="icon" href="/i.png">`);
      if (req.url === "/i.png") return res.writeHead(200, { "content-type": "image/png" }).end(png);
      if (req.url === "/favicon.ico") return res.writeHead(200, { "content-type": "image/x-icon" }).end(icoFile);
      res.writeHead(404).end();
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    host = `localhost:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => new Promise<void>((r) => server.close(() => r())));
  const opts = { isAllowedAddress: (ip: string) => ip === "127.0.0.1" || ip === "::1", anyPort: true };

  it("reads a declared icon and normalises it to a 64px PNG", async () => {
    const icon = await fetchFavicon(host, opts, "http");
    expect(await sharp(icon!).metadata()).toMatchObject({ format: "png", width: 64, height: 64 });
  });

  it("falls back to /favicon.ico and reads the PNG inside it", async () => {
    const bare = createServer((req, res) => {
      if (req.url === "/") return res.writeHead(200, { "content-type": "text/html" }).end("<title>No icons declared</title>");
      if (req.url === "/favicon.ico") return res.writeHead(200, { "content-type": "image/x-icon" }).end(icoFile);
      res.writeHead(404).end();
    });
    await new Promise<void>((r) => bare.listen(0, "127.0.0.1", r));
    try {
      const icon = await fetchFavicon(`localhost:${(bare.address() as AddressInfo).port}`, opts, "http");
      expect(await sharp(icon!).metadata()).toMatchObject({ format: "png", width: 64, height: 64 });
    } finally {
      await new Promise<void>((r) => bare.close(() => r()));
    }
  });

  it("refuses private addresses by default", async () => {
    expect(await fetchFavicon(host, { anyPort: true })).toBeNull();
  });
});
