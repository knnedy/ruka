"use client";

import { useEffect } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { CopyIcon, PencilIcon, QrSmallIcon, ShareIcon } from "@/components/ruka/icons";
import { copyText } from "@/lib/copy-text";

async function copy(url: string) {
  if (await copyText(url)) toast("Link copied");
  else toast("Couldn't copy. Select the link and copy it yourself.");
}

/** Edit, Share and Copy for the Link; pressing C anywhere outside a field copies it too. */
export function HeaderActions({ url, editHref }: { url: string; editHref: string }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "c" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable=true], [role=dialog]") || window.getSelection()?.toString()) return;
      e.preventDefault();
      void copy(url);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [url]);

  return (
    <div className="flex shrink-0 gap-2 max-md:w-full">
      <a href="#qr" aria-label="Jump to the QR code" title="QR code" className={buttonVariants({ variant: "outline", size: "icon", className: "max-md:hidden" })}><QrSmallIcon width={16} height={16} /></a>
      <Link href={editHref} scroll={false} className={buttonVariants({ variant: "outline", className: "max-md:hidden" })}><PencilIcon width={16} height={16} />Edit</Link>
      <Button variant="outline" onClick={async () => {
        if (navigator.share) await navigator.share({ url }).catch(() => {});
        else void copy(url);
      }}><ShareIcon width={16} height={16} />Share</Button>
      <Button variant="brand" className="max-md:flex-1" onClick={() => void copy(url)}>
        <CopyIcon width={16} height={16} />Copy link
        <kbd className="ml-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-[5px] px-1 text-[10.5px] font-semibold opacity-70 shadow-[inset_0_0_0_1px_currentColor] max-md:hidden">C</kbd>
      </Button>
    </div>
  );
}
