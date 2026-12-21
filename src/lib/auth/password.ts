// Length beats composition rules (NIST SP 800-63B); the server enforces the same minimum.
export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 128;

export function passwordStrength(pw: string): { score: 0 | 1 | 2 | 3 | 4; hint: string } {
  if (pw.length === 0) return { score: 0, hint: `At least ${PASSWORD_MIN} characters. A few words together works well.` };
  if (pw.length < PASSWORD_MIN) return { score: 1, hint: `${PASSWORD_MIN - pw.length} more ${PASSWORD_MIN - pw.length === 1 ? "character" : "characters"} to go.` };
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length;
  if (pw.length >= 20 || (pw.length >= 16 && kinds >= 2)) return { score: 4, hint: "Strong." };
  if (pw.length >= 14 || kinds >= 3) return { score: 3, hint: "Good." };
  return { score: 2, hint: "OK. Longer is stronger." };
}
