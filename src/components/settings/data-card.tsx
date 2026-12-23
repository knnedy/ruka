"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, FileUp } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Button } from "@/components/ui/button";
import { readImport, type ImportRow } from "@/lib/import/rows";
import { card, Label, Row } from "./parts";

type Report = { format: "bitly" | "generic"; created: number; skipped: { line: number; reason: string }[]; failed: { line: number; reason: string }[] };
type State =
  | { step: "idle" }
  | { step: "error"; message: string }
  | { step: "preview"; file: File; format: "bitly" | "generic"; rows: ImportRow[]; ignored: string[] }
  | { step: "importing"; count: number }
  | { step: "done"; report: Report };

const MAX_BYTES = 2 * 1024 * 1024;
const MAX_ROWS = 5_000;
const n = (x: number) => x.toLocaleString("en-US");
const links = (x: number) => `${n(x)} ${x === 1 ? "link" : "links"}`;
const strip = (u: string) => u.replace(/^https?:\/\/(www\.)?/i, "");

/** Import links from a CSV (Bitly's export or any file with a destination column) and download everything. */
export function DataCard({ canImport }: { canImport: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<State>({ step: "idle" });

  async function pick(file: File | undefined) {
    if (!file) return;
    if (file.size > MAX_BYTES) return setState({ step: "error", message: "That file is over 2 MB. Split it and import each part." });
    const parsed = readImport(await file.text());
    if (!parsed.ok) return setState({ step: "error", message: parsed.message });
    if (parsed.rows.length === 0) return setState({ step: "error", message: "That file has a header but no links." });
    if (parsed.rows.length > MAX_ROWS) return setState({ step: "error", message: `That file has ${n(parsed.rows.length)} links. Import at most ${n(MAX_ROWS)} at a time.` });
    setState({ step: "preview", file, format: parsed.format, rows: parsed.rows, ignored: parsed.ignored });
  }

  async function start(file: File, count: number) {
    setState({ step: "importing", count });
    const body = new FormData();
    body.set("file", file);
    const res = await fetch("/api/import", { method: "POST", body }).catch(() => null);
    const data = res ? await res.json().catch(() => null) : null;
    if (!res?.ok || !data) return setState({ step: "error", message: data?.error ?? "The import didn't finish. Check your connection and try again; links already imported are kept." });
    setState({ step: "done", report: data as Report });
    router.refresh();
  }

  const reset = () => { setState({ step: "idle" }); if (input.current) input.current.value = ""; };

  return (
    <div className={card}>
      {canImport && (
        <div className="px-4 py-3.5">
          <div className="flex items-center gap-3.5 max-sm:flex-wrap">
            <Label title="Import links" hint="A CSV from Bitly, or any file with a Destination column. Slug, Title and Tags columns are used too." />
            {(state.step === "idle" || state.step === "error") && (
              <Button variant="outline" className="max-sm:w-full" onClick={() => input.current?.click()}><FileUp className="size-4" aria-hidden />Choose a CSV</Button>
            )}
            <input ref={input} type="file" accept=".csv,text/csv" className="sr-only" tabIndex={-1} aria-label="CSV file to import" onChange={(e) => pick(e.target.files?.[0])} />
          </div>

          {state.step === "error" && <p role="alert" className="mt-3 rounded-[10px] bg-danger/8 px-3 py-2.5 text-[13px] text-danger">{state.message}</p>}

          {state.step === "preview" && (
            <div className="mt-3.5 rounded-xl bg-sunken p-3">
              <p className="text-[13.5px]">
                <b className="font-semibold">{state.format === "bitly" ? "Bitly export" : state.file.name}</b>
                <span className="text-muted-foreground"> · {links(state.rows.length)}</span>
              </p>
              <ul className="mt-2.5 grid gap-1.5">
                {state.rows.slice(0, 3).map((r) => (
                  <li key={r.line} className="flex min-w-0 items-center gap-2 text-[12.5px]">
                    <span className="shrink-0 font-semibold text-ink">{r.slug ? `/${r.slug}` : "new link"}</span>
                    <span className="text-muted-foreground" aria-hidden>→</span>
                    <span className="truncate text-muted-foreground">{strip(r.destination) || "no destination"}</span>
                  </li>
                ))}
                {state.rows.length > 3 && <li className="text-[12.5px] text-muted-foreground">and {links(state.rows.length - 3)} more</li>}
              </ul>
              <p className="mt-2.5 text-[12.5px] text-muted-foreground">
                {state.format === "bitly" ? "Custom back-halves are kept where they're free; the rest get new short links. Each link notes its old address." : "Rows without a slug get a short one made for them."}
                {state.ignored.length > 0 && ` Not imported: ${state.ignored.join(", ")}.`}
              </p>
              <div className="mt-3 flex gap-2 max-sm:flex-col">
                <Button variant="brand" onClick={() => start(state.file, state.rows.length)}>Import {links(state.rows.length)}</Button>
                <Button variant="ghost" onClick={reset}>Choose another file</Button>
              </div>
            </div>
          )}

          {state.step === "importing" && (
            <p aria-live="polite" className="mt-3.5 flex items-center gap-2.5 rounded-xl bg-sunken p-3 text-[13.5px]">
              <span className="size-4 animate-spin rounded-full border-2 border-line-2 border-t-brand motion-reduce:animate-none" aria-hidden />
              Importing {links(state.count)}{state.count > 500 ? ". Big files take a minute or two; keep this page open." : "…"}
            </p>
          )}

          {state.step === "done" && <ImportResult report={state.report} onAgain={reset} />}
        </div>
      )}
      <Row className="max-sm:flex-wrap">
        <Label title="All links" hint="Destination, slug, title, tags, clicks and more. Imports straight back into Ruka." />
        <a href="/api/export/links" download className={buttonVariants({ variant: "outline", className: "max-sm:w-full" })}><Download className="size-4" aria-hidden />Download CSV</a>
      </Row>
      <Row className="max-sm:flex-wrap">
        <Label title="Clicks" hint="Every visit from the last 13 months: time, source, place and device. Never who someone is." />
        <a href="/api/export/clicks" download className={buttonVariants({ variant: "outline", className: "max-sm:w-full" })}><Download className="size-4" aria-hidden />Download CSV</a>
      </Row>
    </div>
  );
}

function ImportResult({ report, onAgain }: { report: Report; onAgain: () => void }) {
  const problems = [...report.skipped.map((p) => ({ ...p, kind: "Skipped" })), ...report.failed.map((p) => ({ ...p, kind: "Failed" }))].sort((a, b) => a.line - b.line);
  return (
    <div className="mt-3.5 rounded-xl bg-sunken p-3" aria-live="polite">
      <p className="text-[13.5px]">
        <b className={cn("font-semibold", report.created > 0 && "text-ok")}>Imported {links(report.created)}.</b>
        {report.skipped.length > 0 && <span> {n(report.skipped.length)} skipped.</span>}
        {report.failed.length > 0 && <span> {n(report.failed.length)} failed.</span>}
      </p>
      {problems.length > 0 && (
        <ul className="no-scrollbar mt-2.5 max-h-[220px] overflow-y-auto rounded-lg bg-surface shadow-[inset_0_0_0_1px_var(--line)]">
          {problems.map((p) => (
            <li key={p.line} className="flex gap-3 px-3 py-2 text-[12.5px] [&+&]:border-t [&+&]:border-line">
              <span className="w-[52px] shrink-0 text-muted-foreground tabular-nums">Line {p.line}</span>
              <span className={cn("w-[52px] shrink-0 font-semibold", p.kind === "Failed" ? "text-danger" : "text-ink-2")}>{p.kind}</span>
              <span className="min-w-0 flex-1">{p.reason}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex gap-2 max-sm:flex-col">
        {report.created > 0 && <Link href="/links" className={buttonVariants({ variant: "outline" })}>See your links</Link>}
        <Button variant="ghost" onClick={onAgain}>Import another file</Button>
      </div>
    </div>
  );
}
