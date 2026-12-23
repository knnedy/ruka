import { recreateDatabase } from "./database";
import { testDatabaseUrl } from "./test-env";

// Recreates the test database from the migrations once per run.
export default async function setup() {
  const { url, name } = testDatabaseUrl();
  await recreateDatabase(url, name);
}
