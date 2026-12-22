"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { shortenLink } from "@/app/(app)/links/actions";

/** Pasting a URL while not typing in a field shortens it, copies it and says so. */
export function PasteAnywhere({ host }: { host: string }) {
  const router = useRouter();
  useEffect(() => {
    const onPaste = async (e: ClipboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable], [role=dialog]")) return;
      const text = e.clipboardData?.getData("text/plain").trim() ?? "";
      if (!/^https?:\/\/\S+$/i.test(text)) return;
      e.preventDefault();
      const pending = toast.loading("Shortening…");
      const r = await shortenLink({ destination: text });
      if (!r.ok) return void toast.error(r.error.fields?.destination?.[0] ?? r.error.message, { id: pending });
      const short = `${host}/${r.data.slug}`;
      const copied = await navigator.clipboard?.writeText(`https://${short}`).then(() => true, () => false);
      toast.success(`${short} is live`, { id: pending, description: copied ? "Copied. Paste it anywhere." : undefined });
      router.refresh();
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [host, router]);
  return null;
}
