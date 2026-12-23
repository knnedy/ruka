import { requireMember } from "@/server/auth/session";
import { csvDownload } from "@/server/http/csv-response";
import { exportClicksCsv } from "@/server/services/data-export";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ?link=<id> narrows the export to one Link.
export async function GET(request: Request) {
  const link = new URL(request.url).searchParams.get("link");
  if (link !== null && !UUID.test(link)) return new Response("Not found", { status: 404 });
  const { actor } = await requireMember();
  return csvDownload(exportClicksCsv(actor, link ?? undefined), link ? "ruka-link-clicks" : "ruka-clicks");
}
