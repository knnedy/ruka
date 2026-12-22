// Slug and Handle rules, shared by the server and forms (ADR 0004).
export const SLUG_MIN = 3;
export const SLUG_MAX = 50;
export const GENERATED_SLUG_LENGTH = 7;
export const GENERATED_SLUG_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9_-]*[a-z0-9])?$/;

// Every top-level route plus words that would mislead visitors. Shared with Handles.
export const RESERVED_WORDS = new Set([
  "_next", "about", "abuse", "account", "admin", "api", "app", "assets", "auth", "billing",
  "bio", "blog", "blocked", "careers", "contact", "dashboard", "docs", "domain-root", "domains", "expired", "favicon", "help",
  "home", "inspect", "legal", "links", "login", "logout", "new", "p", "pricing", "privacy", "public",
  "qr", "report", "robots", "ruka", "security", "settings", "sign-in", "sign-out", "sign-up", "signin",
  "signout", "signup", "sitemap", "static", "stats", "status", "support", "terms", "unlock", "warning",
  "www",
]);

export function normalizeSlug(input: string) {
  return input.trim().toLowerCase();
}

// Returns why a normalised Slug is unusable, or null when its shape is fine.
export function slugProblem(slug: string): string | null {
  if (RESERVED_WORDS.has(slug)) return "That word is reserved by Ruka.";
  if (slug.length < SLUG_MIN) return `Use at least ${SLUG_MIN} characters.`;
  if (slug.length > SLUG_MAX) return `Use at most ${SLUG_MAX} characters.`;
  if (!SLUG_PATTERN.test(slug)) {
    return "Use letters, numbers, hyphens and underscores, starting and ending with a letter or number.";
  }
  return null;
}
