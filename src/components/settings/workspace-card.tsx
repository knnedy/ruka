"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { setDefaultDomainAction } from "@/app/(app)/domains/actions";
import { renameWorkspaceAction } from "@/app/(app)/settings/actions";
import { buttonVariants } from "@/components/ui/button";
import { card, field, input, Label, Row, Saved } from "./parts";
import { useAutosave } from "./use-autosave";

export type DomainOption = { id: string | null; hostname: string };

export function WorkspaceCard({ name, canRename, domains, defaultId }: { name: string; canRename: boolean; domains: DomainOption[]; defaultId: string | null }) {
  const ws = useAutosave(name, (v) => renameWorkspaceAction({ name: v }));
  const [domain, setDomain] = useState(defaultId ?? "");
  const [saved, setSaved] = useState(false);
  const [, start] = useTransition();
  const pick = (id: string) => {
    const before = domain;
    setDomain(id);
    start(async () => {
      const r = await setDefaultDomainAction({ id: id || null });
      if (!r.ok) { setDomain(before); return void toast(r.error.message); }
      setSaved(true);
      setTimeout(() => setSaved(false), 1800);
    });
  };
  const custom = domains.some((d) => d.id);
  return (
    <div className={card}>
      <Row className="max-sm:flex-wrap">
        <Label title={<>Workspace name <Saved show={ws.saved} /></>} hint="Shown in the sidebar" />
        <span className={`${field} w-[260px] max-sm:w-full`}>
          <input className={input} value={ws.value} maxLength={40} disabled={!canRename} aria-label="Workspace name" onChange={(e) => ws.setValue(e.target.value)} />
        </span>
      </Row>
      <Row className="max-sm:flex-wrap">
        <Label title={<>Domain for new links <Saved show={saved} /></>} hint={custom ? "Links you've already made keep their address" : "Add your own domain to choose it here"} />
        <span className={`${field} relative w-[220px] pr-8 max-sm:w-full`}>
          <select value={domain} onChange={(e) => pick(e.target.value)} disabled={!custom} aria-label="Domain for new links"
            className="absolute inset-0 cursor-pointer appearance-none rounded-[10px] bg-transparent pr-8 pl-3 text-[13.5px] font-semibold text-ink outline-none disabled:cursor-default">
            {domains.map((d) => <option key={d.id ?? "shared"} value={d.id ?? ""}>{d.hostname}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground" aria-hidden />
        </span>
      </Row>
      <Row className="max-sm:flex-wrap">
        <Label title="Your own domain" hint="Use go.yourname.com for short links and your link in bio" />
        <Link href={custom ? "/domains" : "/domains?add=1"} className={buttonVariants({ variant: "outline", className: "max-sm:w-full" })}>{custom ? "Manage domains" : "Add a domain"}</Link>
      </Row>
    </div>
  );
}
