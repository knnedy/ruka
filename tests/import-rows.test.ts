import { describe, expect, it } from "vitest";
import { backHalf, readImport } from "@/lib/import/rows";

describe("readImport", () => {
  it("reads a generic CSV in any column order and case", () => {
    const r = readImport("Title,TAGS,url,Slug,Notes\nMenu,\"food, winter\",https://cafe.co/menu,menu,x\n,,https://b.com,,\n");
    expect(r).toEqual({
      ok: true,
      format: "generic",
      ignored: ["Notes"],
      rows: [
        { line: 2, destination: "https://cafe.co/menu", slug: "menu", title: "Menu", tags: ["food", "winter"], description: undefined },
        { line: 3, destination: "https://b.com", slug: undefined, title: undefined, tags: [], description: undefined },
      ],
    });
  });

  it.each([
    ["Bitlink,Custom Bitlink,Long URL,Clicks,Status", "bit.ly/3xYz,go.cafe.co/spring,https://cafe.co/spring,12,active"],
    ["Link,Custom Link,Destination URL", "https://bit.ly/3xYz,https://go.cafe.co/spring,https://cafe.co/spring"],
  ])("reads Bitly's export (%s), keeping a custom back-half as the Slug", (header, line) => {
    const r = readImport(`${header}\n${line}\n`);
    if (!r.ok) throw new Error(r.message);
    expect(r.format).toBe("bitly");
    expect(r.rows[0]).toMatchObject({ destination: "https://cafe.co/spring", slug: "spring", description: "Imported from go.cafe.co/spring" });
  });

  it("gives generated Bitly links a new Slug and records the old address", () => {
    const r = readImport("Bitlink,Custom Bitlink,Long URL\nbit.ly/3xYz,,https://cafe.co/a\n");
    if (!r.ok) throw new Error(r.message);
    expect(r.rows[0]).toMatchObject({ slug: undefined, description: "Imported from bit.ly/3xYz" });
  });

  it("treats a lone Link column as the destination", () => {
    const r = readImport("Title,Link\nMenu,https://cafe.co/menu\n");
    expect(r).toMatchObject({ ok: true, format: "generic", rows: [{ destination: "https://cafe.co/menu", description: undefined }] });
  });

  it("explains a file it can't use", () => {
    expect(readImport("")).toEqual({ ok: false, message: "That file is empty." });
    expect(readImport("name,email\na,b\n")).toMatchObject({ ok: false, message: expect.stringContaining("destination column") });
  });
});

describe("backHalf", () => {
  it.each([["bit.ly/spring", "spring"], ["https://go.co/a/b/", "a/b"], ["bit.ly", ""]])("%s → %s", (url, half) => {
    expect(backHalf(url)).toBe(half);
  });
});
