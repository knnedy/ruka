"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { createPageAction } from "@/app/(app)/bio/actions";
import { Button } from "@/components/ui/button";

export function CreatePageForm({ host, suggestion }: { host: string; suggestion: string }) {
  const router = useRouter();
  const [handle, setHandle] = useState(suggestion);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="flex min-w-0 flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const r = await createPageAction({ handle, name: handle });
          if (!r.ok) return setError(r.error.fields?.handle?.[0] ?? r.error.message);
          router.push(`/bio/${r.data.id}`);
        });
      }}
    >
      <label htmlFor="page-handle" className="text-[13.5px] font-semibold">Your page address</label>
      <div className="flex gap-2">
        <div className="flex h-10 min-w-0 flex-1 items-center rounded-md border border-input bg-surface pl-3 focus-within:border-ring focus-within:ring-3 focus-within:ring-sunken">
          <span className="text-muted-foreground">{host}/@</span>
          <input id="page-handle" value={handle} onChange={(e) => setHandle(e.target.value)} autoComplete="off" spellCheck={false} aria-invalid={error ? true : undefined} aria-describedby="page-handle-error" className="h-full min-w-0 flex-1 bg-transparent pl-px font-semibold outline-none" />
        </div>
        <Button type="submit" variant="brand" disabled={pending}>{pending && <Loader2 className="animate-spin" aria-hidden />}Create page</Button>
      </div>
      <p id="page-handle-error" aria-live="polite" className="text-[13px] text-danger empty:hidden">{error}</p>
    </form>
  );
}
