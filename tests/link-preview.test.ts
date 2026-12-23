import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { isPublicAddress } from "@/server/net/ip";
import { fetchPreview } from "@/server/preview/fetch";
import { parsePreview } from "@/server/preview/parse";

describe("public addresses", () => {
  it.each([
    "127.0.0.1", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254", "100.64.0.1",
    "0.0.0.0", "224.0.0.1", "255.255.255.255", "198.18.0.1", "::", "::1", "fc00::1", "fd12:3456::1", "fe80::1",
    "ff02::1", "::ffff:127.0.0.1", "::ffff:10.0.0.1", "64:ff9b::a9fe:a9fe", "2001:db8::1", "2001::1", "2002:0a00:0001::1",
    "not-an-ip", "",
  ])("refuses %s", (ip) => expect(isPublicAddress(ip)).toBe(false));

  it.each(["8.8.8.8", "1.1.1.1", "172.32.0.1", "196.201.214.10", "2606:4700:4700::1111", "::ffff:8.8.8.8", "2a00:1450:4001::200e"])(
    "allows %s",
    (ip) => expect(isPublicAddress(ip)).toBe(true),
  );
});

describe("parsing previews", () => {
  it("prefers Open Graph tags and resolves relative images", () => {
    const html = `<head><title>Fallback</title>
      <meta property="og:title" content="Winter &amp; Spring menu">
      <meta content='Hot food, cold drinks' property='og:description'>
      <meta property="og:image" content="/img/menu.jpg"><meta property="og:site_name" content="Café Zawadi"></head>`;
    expect(parsePreview(html, "https://cafezawadi.co.ke/winter")).toEqual({
      title: "Winter & Spring menu",
      description: "Hot food, cold drinks",
      image: "https://cafezawadi.co.ke/img/menu.jpg",
      siteName: "Café Zawadi",
    });
  });

  it("falls back to the title and description tags, and drops non-web images", () => {
    const html = `<title> Just a  page </title><meta name="description" content="Plain"><meta property="og:image" content="javascript:alert(1)">`;
    expect(parsePreview(html, "https://example.com/")).toEqual({ title: "Just a page", description: "Plain", image: null, siteName: null });
  });
});

describe("fetching previews", () => {
  let server: Server;
  let base = "";
  const loopback = (ip: string) => ip === "127.0.0.1" || ip === "::1";

  beforeAll(async () => {
    server = createServer((req, res) => {
      if (req.url === "/page") {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        return res.end(`<meta property="og:title" content="Rooftop NYE">`);
      }
      if (req.url === "/hop") return res.writeHead(302, { location: "/page" }).end();
      if (req.url === "/to-private") return res.writeHead(302, { location: `http://127.0.0.2:${(server.address() as AddressInfo).port}/page` }).end();
      if (req.url === "/loop") return res.writeHead(302, { location: "/loop" }).end();
      if (req.url === "/pdf") {
        res.writeHead(200, { "content-type": "application/pdf" });
        return res.end("%PDF");
      }
      res.writeHead(404).end();
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    base = `http://localhost:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => new Promise<void>((r) => server.close(() => r())));

  it("refuses to reach a private address by default", async () => {
    expect(await fetchPreview(`${base}/page`, { anyPort: true })).toBeNull();
  });

  it("refuses non-standard ports by default", async () => {
    expect(await fetchPreview(`${base}/page`, { isAllowedAddress: loopback })).toBeNull();
  });

  it("reads a page and follows redirects", async () => {
    const opts = { isAllowedAddress: loopback, anyPort: true };
    expect(await fetchPreview(`${base}/page`, opts)).toMatchObject({ title: "Rooftop NYE" });
    expect(await fetchPreview(`${base}/hop`, opts)).toMatchObject({ title: "Rooftop NYE" });
  });

  it("refuses a redirect to a blocked IP literal, loops and non-HTML", async () => {
    const opts = { isAllowedAddress: loopback, anyPort: true };
    expect(await fetchPreview(`${base}/to-private`, opts)).toBeNull();
    expect(await fetchPreview(`${base}/loop`, opts)).toBeNull();
    expect(await fetchPreview(`${base}/pdf`, opts)).toBeNull();
  });
});
