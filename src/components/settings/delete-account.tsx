"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PasswordInput } from "@/components/auth/password-input";
import { deleteUser } from "@/lib/auth-client";
import { card, Label, Row } from "./parts";

export function DeleteAccount({ links, bio }: { links: number; bio: string | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const linkWords = `${links} ${links === 1 ? "link" : "links"}`;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    start(async () => {
      const r = await deleteUser({ password });
      if (r.error) return void setError(r.error.code === "INVALID_PASSWORD" ? "That isn't your password." : "Couldn't delete the account. Try again.");
      router.replace("/");
      router.refresh();
    });
  };
  return (
    <>
      <div className={`${card} shadow-[0_0_0_1px_color-mix(in_srgb,var(--danger)_28%,var(--line))]`}>
        <Row className="max-sm:flex-wrap">
          <Label title="Delete your account and workspace" hint={links ? `Your ${linkWords} stop working and their addresses are never given to anyone else.` : "Your workspace and everything in it is deleted."} />
          <Button variant="outline" className="text-danger hover:text-danger max-sm:w-full" onClick={() => setOpen(true)}>Delete account</Button>
        </Row>
      </div>
      <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setPassword(""); setError(null); } }}>
        <DialogContent className="sm:max-w-[440px]">
          <form onSubmit={submit} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Delete your account?</DialogTitle>
              <DialogDescription>Everything in your workspace goes with it:</DialogDescription>
            </DialogHeader>
            <ul className="grid list-disc gap-1.5 rounded-[11px] bg-sunken py-3 pr-3.5 pl-7 text-[13px] text-ink-2 shadow-[inset_0_0_0_1px_var(--line)]">
              {links > 0 && <li>{linkWords} stop working. Anyone who opens one, or scans its QR code, gets a not-found page.</li>}
              {bio && <li>Your link in bio at {bio} goes offline.</li>}
              <li>All stats, uploads and QR designs are deleted.</li>
              {links > 0 && <li>The addresses are never given to anyone else.</li>}
            </ul>
            <label className="block">
              <span className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">Type your password to confirm</span>
              <PasswordInput autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            {error && <p role="alert" className="-mt-2 text-[13px] text-danger">{error}</p>}
            <div className="flex justify-end gap-2">
              <DialogClose render={<Button type="button" variant="outline" />}>Keep my account</DialogClose>
              <Button type="submit" variant="destructive" disabled={!password || pending}>Delete everything</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
