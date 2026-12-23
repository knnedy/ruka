import { z } from "zod";

// Server configuration, validated once on first import. SKIP_ENV_VALIDATION=1 for CI builds.
const schema = z.object({
  DATABASE_URL: z.url(),
  DATABASE_URL_DIRECT: z.url().optional(),
  BETTER_AUTH_SECRET: z.string().min(32, "Use at least 32 random characters"),
  BETTER_AUTH_URL: z.url(),
  NEXT_PUBLIC_SHORT_DOMAIN: z.string().min(3),
  // Development only: "COUNTRY/REGION/CITY" used when there are no Vercel location headers.
  DEV_FAKE_GEO: z.string().optional(),
  // Vercel sends it as a bearer token to cron routes.
  CRON_SECRET: z.string().min(16).optional(),
  // "off" disables Better Auth's sign-in/sign-up rate limit; e2e only, ignored on Vercel production.
  AUTH_RATE_LIMIT: z.enum(["on", "off"]).default("on"),
  // Where the local storage module keeps uploads (development; Vercel Blob replaces it later).
  LOCAL_STORAGE_DIR: z.string().default(".storage"),
  // Attaches custom Domains to the Vercel project; without them a local stand-in accepts every Domain.
  VERCEL_API_TOKEN: z.string().min(10).optional(),
  VERCEL_PROJECT_ID: z.string().min(3).optional(),
  VERCEL_TEAM_ID: z.string().min(3).optional(),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export type Env = z.infer<typeof schema>;

function load(): Env {
  if (process.env.SKIP_ENV_VALIDATION === "1") return process.env as unknown as Env;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`);
    throw new Error(`Invalid environment variables:\n${issues.join("\n")}`);
  }
  return parsed.data;
}

export const env = load();
