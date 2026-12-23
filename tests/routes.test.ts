import { readdirSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { RESERVED_WORDS, slugProblem } from "@/lib/links/slug";

// A folder is a route only if it (or a folder inside it) holds a page or route file.
function servesSomething(dir: URL): boolean {
  return readdirSync(dir, { withFileTypes: true }).some((e) =>
    e.isDirectory() ? servesSomething(new URL(`${e.name}/`, dir)) : /^(page|route)\.tsx?$/.test(e.name)
  );
}

// Top-level routes: a short link with the same name would be shadowed by the page.
function topLevelRoutes(): string[] {
  const app = new URL("../src/app/", import.meta.url);
  const dirs = (url: URL) => readdirSync(url, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  const candidates = dirs(app).flatMap((name) =>
    name.startsWith("(") ? dirs(new URL(`${name}/`, app)).map((child) => `${name}/${child}`) : [name]
  );
  return candidates
    .filter((path) => servesSomething(new URL(`${path}/`, app)))
    .map((path) => path.split("/").at(-1) ?? path)
    .filter((name) => !name.startsWith("[") && !name.startsWith("_"));
}

describe("app routes", () => {
  test.each(topLevelRoutes())("/%s is a reserved slug", (route) => {
    expect(RESERVED_WORDS.has(route)).toBe(true);
    expect(slugProblem(route)).toBe("That word is reserved by Ruka.");
  });
});
