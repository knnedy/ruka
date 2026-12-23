import { requireMember } from "@/server/auth/session";
import { csvDownload } from "@/server/http/csv-response";
import { exportLinksCsv } from "@/server/services/data-export";

export async function GET() {
  const { actor } = await requireMember();
  return csvDownload(exportLinksCsv(actor), "ruka-links");
}
