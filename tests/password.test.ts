import { describe, expect, test } from "vitest";
import { PASSWORD_MIN, passwordStrength } from "@/lib/auth/password";

describe("password strength", () => {
  test("counts down to the minimum length", () => {
    expect(passwordStrength("")).toMatchObject({ score: 0 });
    expect(passwordStrength("abc")).toEqual({ score: 1, hint: `${PASSWORD_MIN - 3} more characters to go.` });
    expect(passwordStrength("a".repeat(PASSWORD_MIN - 1)).hint).toBe("1 more character to go.");
  });

  test("rewards length over symbols", () => {
    expect(passwordStrength("abcdefghijkl").score).toBe(2);
    expect(passwordStrength("kiln moon jar 2027").score).toBe(4);
    expect(passwordStrength("correcthorsebatterystaple").score).toBe(4);
  });
});
