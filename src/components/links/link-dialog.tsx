"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Check, Dices, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { checkDestinationAction, checkSlugAction, saveLink } from "@/app/(app)/links/actions";
import { QrCode } from "@/components/ruka/qr-code";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { GENERATED_SLUG_ALPHABET, GENERATED_SLUG_LENGTH } from "@/lib/links/slug";

export type EditableLink = {
  id: string;
  slug: string;
  destination: string;
  tags: string[];
  expiresAt: string | null;
  hasPassword: boolean;
  redirectStatus: 301 | 302;
  previewTitle: string | null;
  previewDescription: string | null;
};

type Preview = { title: string | null; description: string | null; image: string | null; siteName: string | null };
type Check<T> = { state: "idle" | "checking" } | { state: "ok"; value: T } | { state: "error"; message: string };

const UTM = ["utm_source", "utm_medium", "utm_campaign"] as const;

function randomSlug() {
  const bytes = crypto.getRandomValues(new Uint8Array(GENERATED_SLUG_LENGTH));
  return Array.from(bytes, (b) => GENERATED_SLUG_ALPHABET[b % GENERATED_SLUG_ALPHABET.length]).join("");
}

function splitUtm(url: string) {
  try {
    const u = new URL(url);
    const utm = Object.fromEntries(UTM.map((k) => [k, u.searchParams.get(k) ?? ""])) as Record<(typeof UTM)[number], string>;
    UTM.forEach((k) => u.searchParams.delete(k));
    return { base: u.href, utm };
  } catch {
    return { base: url, utm: { utm_source: "", utm_medium: "", utm_campaign: "" } };
  }
}

function withUtm(base: string, utm: Record<string, string>) {
  try {
    const u = new URL(base.includes("://") ? base : `https://${base}`);
    for (const [k, v] of Object.entries(utm)) if (v.trim()) u.searchParams.set(k, v.trim());
    return u.href;
  } catch {
    return base;
  }
}

function localInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

function Option({ label, hint, checked, onChange, children }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void; children?: React.ReactNode }) {
  return (
    <div className="rounded-xl border p-3">
      <label className="flex cursor-pointer items-center gap-3">
        <span className="flex-1">
          <b className="block text-sm font-semibold">{label}</b>
          <small className="text-[12.5px] text-muted-foreground">{hint}</small>
        </span>
        <Switch checked={checked} onCheckedChange={onChange} />
      </label>
      {checked && children && <div className="mt-2.5">{children}</div>}
    </div>
  );
}

export function LinkDialog({ host, link }: { host: string; link?: EditableLink }) {
  const router = useRouter();
  const pathname = usePathname();
  const editing = Boolean(link);
  const initial = useMemo(() => splitUtm(link?.destination ?? ""), [link?.destination]);

  const [destination, setDestination] = useState(initial.base);
  const [slug, setSlug] = useState(link?.slug ?? randomSlug);
  const [tags, setTags] = useState((link?.tags ?? []).join(", "));
  const [useUtm, setUseUtm] = useState(Object.values(initial.utm).some(Boolean));
  const [utm, setUtm] = useState(initial.utm);
  const [useExpiry, setUseExpiry] = useState(Boolean(link?.expiresAt));
  const [expiry, setExpiry] = useState(localInput(link?.expiresAt ?? null));
  const [usePassword, setUsePassword] = useState(Boolean(link?.hasPassword));
  const [password, setPassword] = useState("");
  const [permanent, setPermanent] = useState(link?.redirectStatus === 301);
  const [previewTitle, setPreviewTitle] = useState(link?.previewTitle ?? "");
  const [previewDescription, setPreviewDescription] = useState(link?.previewDescription ?? "");
  const [destResult, setDestResult] = useState<{ for: string; check: Check<Preview | null> } | null>(null);
  const [slugResult, setSlugResult] = useState<{ for: string; check: Check<true> } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, startSaving] = useTransition();
  const form = useRef<HTMLFormElement>(null);

  const debouncedDest = useDebounced(destination.trim(), 450);
  const debouncedSlug = useDebounced(slug.trim(), 300);

  // Results are stored with the value they were checked for; anything else is still checking.
  useEffect(() => {
    if (!debouncedDest) return;
    let live = true;
    checkDestinationAction({ url: debouncedDest }).then((r) => {
      if (!live) return;
      const check: Check<Preview | null> = !r.ok
        ? { state: "error", message: r.error.message }
        : !r.data.ok
          ? { state: "error", message: r.data.message }
          : { state: "ok", value: r.data.preview };
      setDestResult({ for: debouncedDest, check });
    });
    return () => { live = false; };
  }, [debouncedDest]);

  useEffect(() => {
    if (editing || !debouncedSlug) return;
    let live = true;
    checkSlugAction({ slug: debouncedSlug }).then((r) => {
      if (!live) return;
      const check: Check<true> = !r.ok
        ? { state: "error", message: r.error.message }
        : r.data.available
          ? { state: "ok", value: true }
          : { state: "error", message: r.data.reason };
      setSlugResult({ for: debouncedSlug, check });
    });
    return () => { live = false; };
  }, [debouncedSlug, editing]);

  const destCheck: Check<Preview | null> = !destination.trim()
    ? { state: "idle" }
    : destResult?.for === destination.trim() ? destResult.check : { state: "checking" };
  const slugCheck: Check<true> = editing || !slug.trim()
    ? { state: "idle" }
    : slugResult?.for === slug.trim() ? slugResult.check : { state: "checking" };

  function close() {
    router.replace(pathname, { scroll: false });
  }

  function submit() {
    setErrors({});
    startSaving(async () => {
      const result = await saveLink({
        id: link?.id,
        destination: useUtm ? withUtm(destination, utm) : destination,
        slug: editing ? undefined : slug,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        expiresAt: useExpiry && expiry ? new Date(expiry).toISOString() : editing && link?.expiresAt ? null : undefined,
        password: usePassword ? (password ? password : undefined) : link?.hasPassword ? null : undefined,
        redirectStatus: permanent ? 301 : 302,
        title: destCheck.state === "ok" ? (destCheck.value?.title ?? undefined) : undefined,
        previewTitle: previewTitle.trim() || null,
        previewDescription: previewDescription.trim() || null,
      });
      if (!result.ok) {
        const fields = Object.fromEntries(Object.entries(result.error.fields ?? {}).map(([k, v]) => [k, v?.[0] ?? ""]));
        setErrors(Object.keys(fields).length ? fields : { form: result.error.message });
        return;
      }
      const short = `${host}/${result.data.slug}`;
      if (editing) toast(`Saved ${short}`);
      else {
        const copied = await navigator.clipboard?.writeText(`https://${short}`).then(() => true, () => false);
        toast(`${short} is live`, { description: copied ? "Copied. Paste it anywhere." : undefined });
      }
      close();
      router.refresh();
    });
  }

  const preview = destCheck.state === "ok" ? destCheck.value : null;
  let destHost = "";
  try { destHost = new URL(destination.includes("://") ? destination : `https://${destination}`).hostname.replace(/^www\./, ""); } catch { destHost = ""; }
  const cardTitle = previewTitle.trim() || preview?.title || destHost || "Your link";
  const cardText = previewDescription.trim() || preview?.description || "";
  const shortUrl = `${host}/${slug || "…"}`;

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent showCloseButton={false} className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-[980px] md:grid md:grid-cols-[minmax(0,1fr)_360px] md:gap-0">
        <form
          ref={form}
          className="flex flex-col gap-4 p-6"
          onSubmit={(e) => { e.preventDefault(); submit(); }}
          onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); submit(); } }}
        >
          <div className="flex items-center">
            <DialogTitle>{editing ? "Edit link" : "New link"}</DialogTitle>
            <Button type="button" size="icon-sm" variant="ghost" className="ml-auto" onClick={close} aria-label="Close"><X /></Button>
          </div>

          <div className="relative flex flex-col gap-1.5">
            <label htmlFor="link-destination" className="text-[13.5px] font-semibold">Where should it go?</label>
            <Input id="link-destination" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="https://" inputMode="url" autoFocus={!editing} aria-invalid={destCheck.state === "error" || errors.destination ? true : undefined} aria-describedby="link-destination-status" />
            <p id="link-destination-status" aria-live="polite" className={cn("flex items-center gap-1.5 pl-8 text-[13px]", destCheck.state === "error" || errors.destination ? "text-danger" : "text-ok")}>
              {errors.destination ?? (destCheck.state === "checking" ? <span className="text-muted-foreground">Checking…</span> : destCheck.state === "error" ? destCheck.message : destCheck.state === "ok" ? <><Check className="size-3.5" />{preview ? "Checked: safe, and it loads" : "Looks good"}</> : null)}
            </p>
            <svg viewBox="0 0 24 66" className="pointer-events-none absolute top-[74px] left-1 h-[66px] w-6 text-brand" aria-hidden>
              <circle cx="8" cy="4" r="3.2" fill="currentColor" />
              <path d="M8 4C-1 20 2 50 20 60" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="1 5" />
              <path d="m14.5 61.5 6-1-2.2-5.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <div className="flex flex-col gap-1.5 pl-8">
            <label htmlFor="link-slug" className="text-[13.5px] font-semibold">Short link</label>
            <div className={cn("flex h-10 items-center rounded-md border border-input bg-surface pl-3 focus-within:border-ring focus-within:ring-3 focus-within:ring-sunken", editing && "opacity-70")}>
              <span className="text-muted-foreground">{host}/</span>
              <input id="link-slug" value={slug} onChange={(e) => setSlug(e.target.value)} disabled={editing} autoComplete="off" spellCheck={false} aria-describedby="link-slug-status" className="h-full min-w-0 flex-1 bg-transparent pl-px font-semibold outline-none" />
              {!editing && <Button type="button" size="icon-sm" variant="ghost" onClick={() => setSlug(randomSlug())} aria-label="Suggest another name"><Dices /></Button>}
            </div>
            <p id="link-slug-status" aria-live="polite" className={cn("text-[13px]", slugCheck.state === "error" || errors.slug ? "text-danger" : "text-ok")}>
              {editing ? <span className="text-muted-foreground">Short links can&rsquo;t be renamed, so links you&rsquo;ve shared keep working.</span> : errors.slug ?? (slugCheck.state === "error" ? slugCheck.message : slugCheck.state === "ok" ? `${shortUrl} is free. Once it’s yours, no one else can ever use it.` : "")}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="link-tags" className="text-[13.5px] font-semibold">Tags <span className="font-normal text-muted-foreground">(optional, separated by commas)</span></label>
            <Input id="link-tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="campaign, print" />
          </div>

          <div className="grid items-start gap-2.5 sm:grid-cols-2">
            <Option label="Password" hint={link?.hasPassword ? "A password is set" : "Ask before opening"} checked={usePassword} onChange={setUsePassword}>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={link?.hasPassword ? "Leave empty to keep it" : "At least 4 characters"} aria-label="Link password" autoComplete="new-password" aria-invalid={errors.password ? true : undefined} />
              {errors.password && <p className="mt-1 text-[13px] text-danger">{errors.password}</p>}
              <p className="mt-1 text-[12px] text-muted-foreground">Keeps casual visitors out. It isn&rsquo;t strong security.</p>
            </Option>
            <Option label="Expiry date" hint="Stop working after" checked={useExpiry} onChange={setUseExpiry}>
              <Input type="datetime-local" value={expiry} onChange={(e) => setExpiry(e.target.value)} aria-label="Expiry date and time" aria-invalid={errors.expiresAt ? true : undefined} />
              {errors.expiresAt && <p className="mt-1 text-[13px] text-danger">{errors.expiresAt}</p>}
            </Option>
            <Option label="Campaign tags" hint="UTM for your stats" checked={useUtm} onChange={setUseUtm}>
              <div className="grid gap-2">
                {UTM.map((k) => (
                  <Input key={k} value={utm[k]} onChange={(e) => setUtm({ ...utm, [k]: e.target.value })} placeholder={k.replace("utm_", "") === "source" ? "Source, like instagram" : k.replace("utm_", "") === "medium" ? "Medium, like social" : "Campaign, like winter"} aria-label={k} />
                ))}
              </div>
            </Option>
            <Option label="Permanent redirect" hint="301, for SEO. Browsers cache it" checked={permanent} onChange={setPermanent} />
          </div>

          <details className="rounded-xl border p-3">
            <summary className="cursor-pointer text-sm font-semibold">Custom social preview</summary>
            <div className="mt-2.5 grid gap-2">
              <Input value={previewTitle} onChange={(e) => setPreviewTitle(e.target.value)} placeholder={preview?.title ?? "Title chat apps show"} aria-label="Preview title" maxLength={200} />
              <Input value={previewDescription} onChange={(e) => setPreviewDescription(e.target.value)} placeholder={preview?.description ?? "Description chat apps show"} aria-label="Preview description" maxLength={300} />
            </div>
          </details>

          {errors.form && <p className="text-sm text-danger">{errors.form}</p>}
          <div className="mt-1 flex items-center gap-2 border-t pt-4">
            <small className="mr-auto text-muted-foreground">You can change where it goes later</small>
            <Button type="button" variant="outline" onClick={close}>Cancel</Button>
            <Button type="submit" variant="brand" disabled={saving || destCheck.state === "error" || (!editing && slugCheck.state === "error")}>
              {saving && <Loader2 className="animate-spin" aria-hidden />}
              {editing ? "Save changes" : "Create link"}
            </Button>
          </div>
        </form>

        <aside className="hidden flex-col gap-3.5 border-l bg-bg p-6 md:flex" aria-label="Preview">
          <h3 className="text-[13.5px] font-semibold text-muted-foreground">How it looks when you share it</h3>
          <div className="rounded-2xl border bg-surface p-3">
            <div className="rounded-[14px_14px_14px_4px] bg-sunken px-3 py-2.5 text-sm">
              <span className="font-semibold text-[#3b7bea]">{shortUrl}</span>
              <div className="mt-2 overflow-hidden rounded-xl border bg-surface">
                {preview?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- remote preview images can come from any host
                  <img src={preview.image} alt="" className="block h-[130px] w-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="grid h-[90px] place-items-center bg-sunken text-[13px] text-muted-foreground">{destCheck.state === "checking" ? "Loading preview…" : "No preview image"}</div>
                )}
                <div className="px-3 py-2 text-[13px]">
                  <b className="line-clamp-2 font-semibold">{cardTitle}</b>
                  {cardText && <p className="mt-0.5 line-clamp-2 text-muted-foreground">{cardText}</p>}
                  <small className="text-muted-foreground">{preview?.siteName ?? destHost}</small>
                </div>
              </div>
            </div>
          </div>
          <h3 className="text-[13.5px] font-semibold text-muted-foreground">QR code</h3>
          <div className="flex items-center gap-3.5 rounded-2xl border bg-surface p-3">
            <QrCode value={`https://${shortUrl}`} className="size-[104px] shrink-0 p-1" />
            <p className="text-[13px] text-muted-foreground">Download it once the link is saved. Scans count in your stats.</p>
          </div>
        </aside>
      </DialogContent>
    </Dialog>
  );
}
