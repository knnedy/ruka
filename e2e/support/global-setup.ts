import { recreateDatabase } from "../../tests/support/database";
import { E2E_DB } from "./env";

export default async function setup() {
  await recreateDatabase(E2E_DB.url, E2E_DB.name);
}
