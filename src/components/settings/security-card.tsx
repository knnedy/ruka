"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Laptop, ShieldCheck, Smartphone, Tablet } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { signOutDeviceAction } from "@/app/(app)/settings/actions";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { changePassword, revokeOtherSessions } from "@/lib/auth-client";
import { PASSWORD_MIN, passwordStrength } from "@/lib/auth/password";
import type { DeviceKind } from "@/lib/settings/device";
import { card, Label, Row } from "./parts";

export type Device = { id: string; label: string; kind: DeviceKind; current: boolean; lastUsed: string; signedIn: string };

const ICON = { computer: Laptop, phone: Smartphone, tablet: Tablet };

export function SecurityCard({ changed, devices }: { changed: string | null; devices: Device[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [others, setOthers] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const strength = passwordStrength(next);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    start(async () => {
      const r = await changePassword({ currentPassword: current, newPassword: next, revokeOtherSessions: others });
      if (r.error) return void setError(r.error.code === "INVALID_PASSWORD" ? "That isn't your current password." : r.error.message ?? "Couldn't change the password.");
      toast(others ? "Password changed. Your other devices are signed out." : "Password changed.");
      setOpen(false); setCurrent(""); setNext("");
      router.refresh();
    });
  };

  const signOut = (id: string) => start(async () => {
    const r = await signOutDeviceAction({ id });
    if (!r.ok) toast(r.error.message);
  });
  const signOutOthers = () => start(async () => {
    const r = await revokeOtherSessions();
    if (r.error) return void toast("Couldn't sign the other devices out. Try again.");
    toast("Signed out everywhere else.");
    router.refresh();
  });

  return (
    <>
      <div className={card}>
        <Row>
          <Label title="Password" hint={changed ? `Last changed ${changed}` : `At least ${PASSWORD_MIN} characters`} />
          {!open && <Button variant="outline" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="pw-form">Change password</Button>}
        </Row>
        <div id="pw-form" className={cn("grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
          <div className="overflow-hidden">
            {open && (
              <form onSubmit={submit} className="grid gap-3.5 border-t border-line p-4">
                <label className="block">
                  <span className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">Current password</span>
                  <PasswordInput autoFocus autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
                </label>
                <label className="block">
                  <span className="mb-1.5 flex text-[12.5px] font-semibold text-ink-2">New password <span className="ml-auto text-[12px] font-normal text-muted-foreground">At least {PASSWORD_MIN} characters</span></span>
                  <PasswordInput autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} placeholder="A few words you'll remember" required />
                  <span className="mt-2 flex gap-1" aria-hidden>{[1, 2, 3, 4].map((i) => <i key={i} className={cn("h-1 flex-1 rounded-full bg-line-2", i <= strength.score && (strength.score >= 3 ? "bg-ok" : "bg-warn"))} />)}</span>
                  <small className={cn("mt-1.5 block text-[12.5px] text-muted-foreground", strength.score >= 3 && "text-ok")}>{strength.hint}</small>
                </label>
                <label className="flex cursor-pointer items-center gap-2.5 text-[13.5px]">
                  <input type="checkbox" checked={others} onChange={(e) => setOthers(e.target.checked)} className="size-4 accent-ink" /> Sign out my other devices
                </label>
                {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => { setOpen(false); setError(null); }}>Cancel</Button>
                  <Button type="submit" disabled={pending || next.length < PASSWORD_MIN || !current}>Change password</Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      <div className={`${card} mt-3`}>
        {devices.map((d) => {
          const Icon = ICON[d.kind];
          return (
            <Row key={d.id}>
              <span className="grid size-[38px] shrink-0 place-items-center rounded-[10px] bg-sunken text-ink-2 shadow-[inset_0_0_0_1px_var(--line)]"><Icon className="size-4" aria-hidden /></span>
              <Label title={d.label} hint={d.current ? "Active now" : `Last used ${d.lastUsed} · signed in ${d.signedIn}`}>
                {d.current && <span className="rounded-full bg-ok/12 px-[7px] py-px text-[11.5px] font-bold text-ok">This device</span>}
              </Label>
              {!d.current && <Button variant="outline" size="sm" disabled={pending} onClick={() => signOut(d.id)}>Sign out</Button>}
            </Row>
          );
        })}
        <div className="flex items-center gap-2.5 rounded-b-[14px] border-t border-line bg-sunken px-4 py-3 text-[12.5px] text-muted-foreground max-sm:flex-wrap">
          <ShieldCheck className="size-4 shrink-0" aria-hidden />
          <span>Ruka never keeps IP addresses, so places aren&apos;t shown here.</span>
          {devices.length > 1 && <Button variant="outline" size="sm" className="ml-auto max-sm:ml-0 max-sm:w-full" disabled={pending} onClick={signOutOthers}>Sign out everywhere else</Button>}
        </div>
      </div>
    </>
  );
}
