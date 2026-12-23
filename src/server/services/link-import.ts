import "server-only";
import type { Actor } from "@/server/auth/session";
import { AppError } from "@/server/errors";
import { readImport } from "@/lib/import/rows";
import { requireRole } from "./access";
import { LIMITS } from "./limits";
import { createLink } from "./links";

export type ImportProblem = { line: number; reason: string };
export type ImportReport = { format: "bitly" | "generic"; created: number; skipped: ImportProblem[]; failed: ImportProblem[] };

/** Creates a Link per row through the Link service, so every rule applies, and reports each row. */
export async function importLinks(actor: Actor, csv: string): Promise<ImportReport> {
  await requireRole(actor, "editor");
  if (Buffer.byteLength(csv) > LIMITS.importMaxBytes) throw new AppError("invalid", "That file is over 2 MB. Split it and import each part.");
  const parsed = readImport(csv);
  if (!parsed.ok) throw new AppError("invalid", parsed.message);
  if (parsed.rows.length === 0) throw new AppError("invalid", "That file has a header but no links.");
  if (parsed.rows.length > LIMITS.importMaxRows) {
    throw new AppError("invalid", `That file has ${parsed.rows.length.toLocaleString("en-US")} links. Import at most ${LIMITS.importMaxRows.toLocaleString("en-US")} at a time.`);
  }

  const report: ImportReport = { format: parsed.format, created: 0, skipped: [], failed: [] };
  let stop: string | null = null;
  for (const row of parsed.rows) {
    if (stop) { report.failed.push({ line: row.line, reason: stop }); continue; }
    if (!row.destination) { report.failed.push({ line: row.line, reason: "No destination." }); continue; }
    try {
      await createLink(actor, { destination: row.destination, slug: row.slug, title: row.title, description: row.description, tags: row.tags }, "import");
      report.created++;
    } catch (e) {
      if (!(e instanceof AppError)) {
        console.error("Import row failed", e);
        report.failed.push({ line: row.line, reason: "Couldn't save this row. Try importing it again." });
      } else if (e.code === "limit_exceeded") {
        stop = "Today's import limit was reached. Import the rest tomorrow.";
        report.failed.push({ line: row.line, reason: stop });
      } else if (e.code === "conflict" || e.code === "invalid") {
        report.skipped.push({ line: row.line, reason: row.slug && e.code === "conflict" ? `“${row.slug}”: ${e.message}` : e.message });
      } else throw e;
    }
  }
  return report;
}
