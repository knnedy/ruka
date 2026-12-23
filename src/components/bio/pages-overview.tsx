"use client";

import { useState } from "react";
import { Check, Copy, Plus } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CreatePageForm } from "./create-page-form";
import { copyText } from "@/lib/copy-text";

/** Copies a Page's public address and confirms in place. */
export function CopyAddress({ url, label }: { url: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      aria-label={`Copy ${label}`}
      title="Copy address"
      onClick={() => copyText(url).then((ok) => {
        if (!ok) return void toast("Couldn't copy the address");
        setDone(true);
        toast("Address copied");
        setTimeout(() => setDone(false), 1500);
      })}
      className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-sunken hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {done ? <Check className="size-3.5 text-ok" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
    </button>
  );
}

/** "New page" as a header button or as the dashed card at the end of the grid. */
export function NewPageDialog({ host, variant }: { host: string; variant: "button" | "card" }) {
  return (
    <Dialog>
      <DialogTrigger
        render={variant === "button" ? <Button variant="brand" size="sm" /> : (
          <button type="button" className={cn("flex min-h-[220px] w-full flex-col items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-dashed border-line-2 p-6 text-center text-ink-2 transition-colors hover:border-ink-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none")} />
        )}
      >
        {variant === "button" ? <><Plus />New page</> : (
          <>
            <span className="grid size-10 place-items-center rounded-full bg-sunken"><Plus className="size-5" aria-hidden /></span>
            <b className="text-[14.5px] font-semibold">New page</b>
            <span className="max-w-[220px] text-[13px] text-muted-foreground">Another address for a project, a shop or an event.</span>
          </>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>New page</DialogTitle>
          <DialogDescription>Pick its address. You can change it later in the page&apos;s settings.</DialogDescription>
        </DialogHeader>
        <CreatePageForm host={host} suggestion="" />
      </DialogContent>
    </Dialog>
  );
}
