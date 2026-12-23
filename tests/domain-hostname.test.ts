import { describe, expect, it } from "vitest";
import { domainRecords, normalizeHostname, splitHostname } from "@/lib/domains/hostname";
import { describeDevice } from "@/lib/settings/device";

describe("custom Domain hostnames", () => {
  it("cleans up what people paste and keeps only the hostname", () => {
    expect(normalizeHostname("  https://Go.Amina.KE/menu?x=1 ")).toEqual({ ok: true, hostname: "go.amina.ke" });
    expect(normalizeHostname("links.studio.co.ke.")).toEqual({ ok: true, hostname: "links.studio.co.ke" });
  });

  it("refuses things that aren't domains, and Ruka's own", () => {
    for (const bad of ["", "amina", "go amina.ke", "-go.amina.ke", "go.amina.k3", "192.168.1.4"]) expect(normalizeHostname(bad).ok, bad).toBe(false);
    expect(normalizeHostname("ruka.test", ["ruka.test"])).toMatchObject({ ok: false, message: "That's Ruka's own domain. Use one you own." });
    expect(normalizeHostname("x.ruka.test", ["ruka.test:443"]).ok).toBe(false);
  });

  it("shows records relative to the domain you bought, Kenyan second levels included", () => {
    expect(splitHostname("go.amina.co.ke")).toEqual({ registrable: "amina.co.ke", sub: "go" });
    expect(splitHostname("go.amina.ke")).toEqual({ registrable: "amina.ke", sub: "go" });
    const target = { cname: "cname.example", ip: "76.76.21.21" };
    expect(domainRecords("go.amina.ke", "tok", target)).toEqual([
      { type: "CNAME", name: "go", value: "cname.example" },
      { type: "TXT", name: "_ruka.go", value: "ruka-verify=tok" },
    ]);
    expect(domainRecords("amina.co.ke", "tok", target)).toEqual([
      { type: "A", name: "@", value: "76.76.21.21" },
      { type: "TXT", name: "_ruka", value: "ruka-verify=tok" },
    ]);
  });
});

describe("device names", () => {
  it("names browsers and systems the way people say them", () => {
    expect(describeDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36")).toEqual({ label: "Chrome on Mac", kind: "computer" });
    expect(describeDevice("Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1")).toEqual({ label: "Safari on iPhone", kind: "phone" });
    expect(describeDevice("Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0 Mobile Safari/537.36")).toEqual({ label: "Samsung Internet on Android", kind: "phone" });
    expect(describeDevice("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0")).toEqual({ label: "Edge on Windows", kind: "computer" });
    expect(describeDevice(null)).toEqual({ label: "Unknown device", kind: "computer" });
  });
});
