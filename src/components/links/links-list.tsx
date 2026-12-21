"use client";

import { toast } from "sonner";
import { LinkRow, type LinkRowData } from "@/components/ruka/link-row";

export function LinksList({ rows }: { rows: LinkRowData[] }) {
  async function copy(row: LinkRowData) {
    const short = `${row.host}/${row.slug}`;
    const ok = await navigator.clipboard?.writeText(`https://${short}`).then(() => true, () => false);
    toast(ok ? `Copied ${short}` : `Couldn't copy. The link is ${short}`);
  }
  return (
    <div className="overflow-hidden rounded-xl border bg-surface [&>*+*]:border-t">
      {rows.map((row) => <LinkRow key={row.href} link={row} onCopy={() => copy(row)} />)}
    </div>
  );
}
