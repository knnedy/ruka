import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { uuid } from "@/lib/uuid";

describe("uuid", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("makes valid v4 ids even where crypto.randomUUID is missing (plain-http pages)", () => {
    const real = globalThis.crypto;
    vi.stubGlobal("crypto", { getRandomValues: (a: Uint8Array) => real.getRandomValues(a) });
    const ids = new Set(Array.from({ length: 200 }, () => uuid()));
    expect(ids.size).toBe(200);
    for (const id of ids) expect(z.uuidv4().safeParse(id).success).toBe(true);
  });
});
