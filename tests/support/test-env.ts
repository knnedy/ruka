import { loadEnvConfig } from "@next/env";

// TEST_DATABASE_URL, or DATABASE_URL renamed `ruka_test`; a name override renames either.
export function testDatabaseUrl(nameOverride?: string) {
  loadEnvConfig(process.cwd());
  const raw = process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL;
  if (!raw) throw new Error("Set TEST_DATABASE_URL or DATABASE_URL to run tests");
  const url = new URL(raw);
  if (nameOverride || !process.env.TEST_DATABASE_URL) url.pathname = `/${nameOverride ?? "ruka_test"}`;
  const name = url.pathname.slice(1);
  if (!name.endsWith("_test")) {
    throw new Error(`Refusing to run tests against "${name}": the database name must end in _test`);
  }
  return { url: url.toString(), name };
}

// Values the app's env schema needs, fixed for tests.
export const testEnv = {
  LOCAL_STORAGE_DIR: `${process.env.TMPDIR ?? "/tmp"}/ruka-test-storage`,
  BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret-0000",
  BETTER_AUTH_URL: "http://localhost:3000",
  NEXT_PUBLIC_SHORT_DOMAIN: "ruka.test",
};
