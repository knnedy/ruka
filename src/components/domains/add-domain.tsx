"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { addDomainAction } from "@/app/(app)/domains/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { normalizeHostname } from "@/lib/domains/hostname";

/** The "Add a domain" button and its dialog; opens by itself with ?add=1. */
export function AddDomain({ startOpen = false, blocked, label = "Add a domain" }: { startOpen?: boolean; blocked: string[]; label?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(startOpen);
  const [value, setValue] = useState("");
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const check = value.trim() ? normalizeHostname(value, blocked) : null;
  const local = check && !check.ok && value.includes(".") ? check.message : null;
  const error = serverError ?? local;
  const host = check?.ok ? check.hostname : "go.yourname.com";

  const close = (o: boolean) => {
    setOpen(o);
    if (!o) { setValue(""); setServerError(null); if (startOpen) router.replace("/domains", { scroll: false }); }
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!check?.ok) return;
    start(async () => {
      const r = await addDomainAction({ hostname: check.hostname });
      if (!r.ok) return void setServerError(r.error.fields?.hostname?.[0] ?? r.error.message);
      close(false);
      router.refresh();
    });
  };

  return (
    <>
      <Button onClick={() => setOpen(true)} aria-label={label}><Plus className="size-4" aria-hidden /><span className="max-sm:hidden">{label}</span></Button>
      <Dialog open={open} onOpenChange={close}>
        <DialogContent className="sm:max-w-[440px]">
          <form onSubmit={submit} className="grid gap-3">
            <DialogHeader>
              <DialogTitle>Add a domain</DialogTitle>
              <DialogDescription>Use one you already own. A short subdomain like go. or links. works best.</DialogDescription>
            </DialogHeader>
            <label className="mt-1 block">
              <span className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">Domain</span>
              <span className="flex h-11 items-center gap-1 rounded-[10px] px-3 shadow-[inset_0_0_0_1px_var(--line-2)] focus-within:shadow-[inset_0_0_0_1px_var(--ring)]">
                <span className="text-[14px] text-muted-foreground" aria-hidden>https://</span>
                <input autoFocus value={value} onChange={(e) => { setValue(e.target.value); setServerError(null); }} placeholder="go.yourname.com" spellCheck={false} autoCapitalize="none" autoComplete="off" inputMode="url"
                  aria-invalid={Boolean(error)} aria-describedby="domain-error" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground" />
              </span>
              <span id="domain-error" aria-live="polite" className="mt-1.5 block min-h-[18px] text-[12.5px] text-danger">{error}</span>
            </label>
            <p className="rounded-[11px] bg-sunken px-3.5 py-3 text-[12.5px] text-ink-2 shadow-[inset_0_0_0_1px_var(--line)]"><b className="text-ink">Why a subdomain?</b> Your website stays exactly where it is, and you only add two small records. Using the whole domain (yourname.com) means it can only be used for Ruka.</p>
            <p className="text-[13px] text-muted-foreground">Your links will read <b className="text-ink">{host}/menu</b></p>
            <div className="mt-1 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => close(false)}>Cancel</Button>
              <Button type="submit" disabled={!check?.ok || pending}>{pending ? "Adding…" : "Add domain"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
