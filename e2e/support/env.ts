import { testDatabaseUrl, testEnv } from "../../tests/support/test-env";

export const PORT = 3100;
export const BASE_URL = `http://localhost:${PORT}`;
// Separate from Vitest's database, which is wiped on every unit-test run.
export const E2E_DB = testDatabaseUrl("ruka_e2e_test");

export const serverEnv = {
  DATABASE_URL: E2E_DB.url,
  BETTER_AUTH_SECRET: testEnv.BETTER_AUTH_SECRET,
  BETTER_AUTH_URL: BASE_URL,
  NEXT_PUBLIC_SHORT_DOMAIN: `localhost:${PORT}`,
  PORT: String(PORT),
  // Many sign-ups from one IP in a few seconds would trip the 3-per-10s auth limit.
  AUTH_RATE_LIMIT: "off",
};
