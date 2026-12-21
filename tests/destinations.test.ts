import { afterEach, describe, expect, it } from "vitest";
import { AppError } from "@/server/errors";
import { createLink } from "@/server/services/links";
import { useThreatChecker } from "@/server/services/safety";
import { createMember } from "./support/factories";

async function destinationError(destination: string) {
  const { actor } = await createMember();
  const error = await createLink(actor, { destination }).then(
    () => null,
    (e: unknown) => e,
  );
  expect(error, `${destination} should be rejected`).toBeInstanceOf(AppError);
  expect((error as AppError).code).toBe("invalid");
  return (error as AppError).fields?.destination?.[0] ?? "";
}

describe("createLink: Destination validation", () => {
  afterEach(() => useThreatChecker(null));

  it.each([
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "file:///etc/passwd",
    "ftp://example.com/file",
    "mailto:someone@example.com",
  ])("rejects the non-web scheme in %s", async (destination) => {
    expect(await destinationError(destination)).toMatch(/http/i);
  });

  it.each(["example.com", "not a url", ""])("rejects %j, which is not a full URL", async (d) => {
    expect(await destinationError(d)).toBeTruthy();
  });

  it.each([
    "http://127.0.0.1/admin",
    "http://2130706433/",
    "http://[::1]/",
    "https://192.168.1.10:8080/",
    "http://localhost:5432",
    "http://printer.local/",
    "http://intranet/",
  ])("rejects the non-public host in %s", async (destination) => {
    expect(await destinationError(destination)).toMatch(/public/i);
  });

  it("rejects URLs carrying credentials, a common phishing disguise", async () => {
    expect(await destinationError("https://paypal.com@evil.example/login")).toMatch(/password|user/i);
  });

  it.each(["https://аpple.com/", "https://аррӏе.com/", "https://gοogle.com/"])(
    "rejects the look-alike domain %s",
    async (destination) => {
      expect(await destinationError(destination)).toMatch(/look/i);
    },
  );

  it.each(["https://bit.ly/abc", "https://www.tinyurl.com/x", "https://t.co/xyz"])(
    "rejects the URL shortener in %s, so redirect chains can't hide a Destination",
    async (destination) => {
      expect(await destinationError(destination)).toMatch(/shortener/i);
    },
  );

  it.each(["https://ruka.test/abc", "https://www.ruka.test/abc", "http://localhost:3000/dashboard"])(
    "rejects a link back to Ruka itself: %s",
    async (destination) => {
      expect(await destinationError(destination)).toBeTruthy();
    },
  );

  it("rejects Destinations over 2048 characters", async () => {
    expect(await destinationError(`https://example.com/${"a".repeat(2048)}`)).toMatch(/long/i);
  });

  it("rejects hosts on the threat blocklist", async () => {
    expect(await destinationError("https://testsafebrowsing.appspot.com/s/phishing.html")).toMatch(
      /harmful/i,
    );
  });

  it.each([
    ["HTTPS://Example.COM/Path?q=1", "https://example.com/Path?q=1"],
    ["https://bücher.de/", "https://xn--bcher-kva.de/"],
    ["https://пример.рф/", "https://xn--e1afmkfd.xn--p1ai/"],
  ])("accepts %s and stores it normalised", async (input, stored) => {
    const { actor } = await createMember();
    expect((await createLink(actor, { destination: input })).destination).toBe(stored);
  });
});

describe("createLink: threat checks", () => {
  afterEach(() => useThreatChecker(null));

  it("records when a Destination passed the threat check", async () => {
    const { actor } = await createMember();
    const link = await createLink(actor, { destination: "https://example.com/" });
    expect(link.safetyCheckedAt).toBeInstanceOf(Date);
    expect(link.flag).toBe("none");
  });

  it("fails open when the checker is unavailable, leaving the Link to be rechecked", async () => {
    useThreatChecker({ check: async () => "unknown" });
    const { actor } = await createMember();
    const link = await createLink(actor, { destination: "https://example.com/" });
    expect(link.safetyCheckedAt).toBeNull();
  });

  it("fails open when the checker throws", async () => {
    useThreatChecker({
      check: async () => {
        throw new Error("network down");
      },
    });
    const { actor } = await createMember();
    expect((await createLink(actor, { destination: "https://example.com/" })).safetyCheckedAt).toBeNull();
  });
});
