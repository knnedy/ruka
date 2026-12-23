"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PauseIcon, TrashIcon } from "@/components/ruka/icons";
import { deleteLinkAction, setLinkStatusAction } from "@/app/(app)/links/actions";

/** Pause or resume the Link, and delete it after a confirmation that names what is lost. */
export function LinkControls({ id, short, paused }: { id: string; short: string; paused: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="flex gap-2 px-4 pt-1.5 pb-4">
      <Button variant="outline" size="sm" className="flex-1" disabled={pending} onClick={() => start(async () => {
        const r = await setLinkStatusAction({ id, status: paused ? "active" : "paused" });
        if (!r.ok) return void toast(r.error.message);
        toast(paused ? `${short} is live again` : `${short} is paused`, { description: paused ? undefined : "People who open it see that it's paused." });
        router.refresh();
      })}>
        {paused ? "Resume" : <><PauseIcon width={15} height={15} />Pause</>}
      </Button>
      <Button variant="outline" size="sm" className="flex-1 text-danger hover:text-danger" onClick={() => setConfirm(true)}><TrashIcon width={15} height={15} />Delete</Button>
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Delete {short}?</DialogTitle>
            <DialogDescription>Anyone who opens it, or scans its QR code, gets a not-found page. Its stats go too. The address can&apos;t be used again.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Keep it</DialogClose>
            <Button variant="destructive" disabled={pending} onClick={() => start(async () => {
              const r = await deleteLinkAction({ id });
              if (!r.ok) return void toast(r.error.message);
              toast(`${short} deleted`);
              router.push("/links");
            })}>Delete link</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
