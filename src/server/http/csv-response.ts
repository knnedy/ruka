import "server-only";
import { AppError } from "@/server/errors";

/** Streams CSV lines as a download; the first line is read before responding, so access errors still get a status. */
export async function csvDownload(lines: AsyncGenerator<string>, name: string) {
  let first: IteratorResult<string>;
  try {
    first = await lines.next();
  } catch (error) {
    if (error instanceof AppError) return new Response(error.message, { status: error.code === "not_found" ? 404 : 403 });
    throw error;
  }
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      // A BOM, so Excel reads the file as UTF-8 (names with accents, emoji in titles).
      controller.enqueue(encoder.encode(`\ufeff${first.done ? "" : first.value}`));
    },
    async pull(controller) {
      const next = await lines.next();
      if (next.done) controller.close();
      else controller.enqueue(encoder.encode(next.value));
    },
    async cancel() {
      await lines.return(undefined);
    },
  });
  const day = new Date().toISOString().slice(0, 10);
  return new Response(stream, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
