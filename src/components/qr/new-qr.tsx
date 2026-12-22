"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { saveQrStyleAction } from "@/app/(app)/qr/actions";
import { LinkPicker } from "@/components/bio/editor/link-picker";
import type { EditorLink } from "@/components/bio/editor/editor";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { DEFAULT_QR_STYLE } from "@/lib/qr/style";

/** Pick a link, or paste one to shorten, and open its QR code in the designer. */
export function NewQr({ links, codeIds, rangeQuery, label = "New QR code", startOpen = false }: { links: EditorLink[]; codeIds: string[]; rangeQuery: string; label?: string; startOpen?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(startOpen);
  const [pending, start] = useTransition();
  const used = new Set(codeIds);
  const go = (id: string) => router.push(`/qr?${rangeQuery}code=${id}`, { scroll: false });

  return (
    <>
      <Button onClick={() => setOpen(true)} aria-label={label}><Plus className="size-4" aria-hidden /><span className="max-sm:hidden">{label}</span></Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-0 p-2 sm:max-w-[420px]" showCloseButton={false}>
          <DialogTitle className="sr-only">New QR code</DialogTitle>
          {pending ? (
            <p className="flex items-center justify-center gap-2 py-10 text-[13px] text-muted-foreground"><Loader2 className="size-4 animate-spin" aria-hidden />Making the QR code…</p>
          ) : (
            <LinkPicker links={links} usedIds={used} title="Which link should the code open?" usedLabel="Has a QR code"
              onPick={({ link }) => {
                if (used.has(link.id)) return go(link.id);
                start(async () => {
                  const r = await saveQrStyleAction({ id: link.id, style: DEFAULT_QR_STYLE });
                  if (!r.ok) return void toast(r.error.message);
                  setOpen(false);
                  go(link.id);
                });
              }} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
