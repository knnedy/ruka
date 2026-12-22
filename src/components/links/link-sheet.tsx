"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { CheckIcon, ChevronDownIcon, ClockIcon, DiceIcon, LockIcon, QrSmallIcon, RedirectIcon, ShareIcon, TagIcon, UtmIcon, XIcon } from "@/components/ruka/icons";
import { tagColor } from "@/lib/links/tag-color";
import { Favicon } from "./favicon";
import { toast } from "sonner";
import { cn } from "cn";
import { checkDestinationAction, checkSlugAction, saveLink } from "@/app/(app)/links/actions";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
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

/** One option per line; opens in place. Toggles switch on and reveal their field. */
function OptionRow({ icon, label, summary, open, onToggle, toggle, children }: {
  icon: React.ReactNode;
  label: string;
  summary?: string;
  open: boolean;
  onToggle: (open: boolean) => void;
  toggle?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="border-t first:border-t-0">
      <div className="flex h-[42px] items-center gap-3 px-3 text-[13.5px]">
        <span className="text-muted-foreground">{icon}</span>
        <b className="font-semibold">{label}</b>
        {toggle ? (
          <span className="ml-auto"><Switch checked={open} onCheckedChange={onToggle} aria-label={label} /></span>
        ) : (
          <button type="button" aria-expanded={open} onClick={() => onToggle(!open)} className="ml-auto flex items-center gap-1 rounded-md px-1 text-muted-foreground hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            {summary}
            <ChevronDownIcon width={16} height={16} className={cn("transition-transform", open && "rotate-180")} />
          </button>
        )}
      </div>
      {open && children && <div className="px-3 pb-3">{children}</div>}
    </div>
  );
}

export function LinkSheet({ host, link }: { host: string; link?: EditableLink }) {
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
  const [openRow, setOpenRow] = useState<string | null>(null);
  const [showPreviewFields, setShowPreviewFields] = useState(Boolean(link?.previewTitle || link?.previewDescription));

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

  const tagList = tags.split(",").map((t) => t.trim()).filter(Boolean);
  const status = (text: React.ReactNode, tone: "ok" | "error" | "muted") => (
    <p aria-live="polite" className={cn("mt-1.5 flex items-center gap-1.5 text-[12.5px]", tone === "ok" ? "text-ok" : tone === "error" ? "text-danger" : "text-muted-foreground")}>{text}</p>
  );

  return (
    <Sheet open onOpenChange={(open) => !open && close()}>
      <SheetContent showCloseButton={false} className="inset-y-2! right-2! h-auto! w-[calc(100%-16px)]! gap-0 overflow-hidden rounded-[14px] border-0 p-0 shadow-[0_0_0_1px_var(--line-2),0_30px_80px_-20px_rgb(0_0_0/0.4)] sm:max-w-[460px]! max-sm:inset-0! max-sm:w-full! max-sm:rounded-none">
        <form
          ref={form}
          className="flex h-full min-h-0 flex-col"
          onSubmit={(e) => { e.preventDefault(); submit(); }}
          onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); submit(); } }}
        >
          <header className="flex items-center px-[22px] pt-4 pb-3">
            <SheetTitle className="text-lg font-bold tracking-[-0.02em]">{editing ? "Edit link" : "New link"}</SheetTitle>
            <button type="button" onClick={close} aria-label="Close" className="-mr-1.5 ml-auto grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-sunken hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"><XIcon /></button>
          </header>

          <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-[22px] pt-1 pb-4">
            <div>
              <label htmlFor="link-destination" className="mb-1.5 block text-[13px] font-semibold">Where should it go?</label>
              <div className={cn("flex h-10 items-center gap-2.5 rounded-[10px] bg-surface pr-2 pl-3 shadow-[inset_0_0_0_1px_var(--line-2)] focus-within:shadow-[inset_0_0_0_1.5px_var(--ink),0_0_0_3px_var(--sunken)]", (destCheck.state === "error" || errors.destination) && "shadow-[inset_0_0_0_1.5px_var(--danger)]")}>
                {destHost && destCheck.state === "ok" && <Favicon host={destHost} className="size-[18px] rounded-[5px] bg-transparent shadow-none" />}
                <input id="link-destination" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="https://" inputMode="url" autoFocus={!editing} autoComplete="off" aria-invalid={destCheck.state === "error" || errors.destination ? true : undefined} className="h-full min-w-0 flex-1 bg-transparent text-[14.5px] outline-none placeholder:text-muted-foreground" />
              </div>
              {errors.destination ? status(errors.destination, "error") : destCheck.state === "checking" ? status("Checking…", "muted") : destCheck.state === "error" ? status(destCheck.message, "error") : destCheck.state === "ok" ? status(<><CheckIcon width={14} height={14} />{preview ? "Safe, and it loads" : "Looks good"}</>, "ok") : null}
            </div>

            <div className="-my-1.5 ml-3.5 flex items-center gap-2.5 text-xs text-muted-foreground" aria-hidden>
              <svg viewBox="0 0 16 26" className="h-[26px] w-4 text-brand"><circle cx="4" cy="3" r="2.4" fill="currentColor" /><path d="M4 3C0 11 2 19 11 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="1 4" /><path d="m7.5 23.5 4-1.3-1.8-3.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              becomes
            </div>

            <div>
              <label htmlFor="link-slug" className="mb-1.5 block text-[13px] font-semibold">Short link</label>
              <div className={cn("flex h-10 items-center rounded-[10px] bg-surface pl-3 shadow-[inset_0_0_0_1px_var(--line-2)] focus-within:shadow-[inset_0_0_0_1.5px_var(--ink),0_0_0_3px_var(--sunken)]", editing && "opacity-70")}>
                <span className="text-muted-foreground">{host}/</span>
                <input id="link-slug" value={slug} onChange={(e) => setSlug(e.target.value)} disabled={editing} autoComplete="off" spellCheck={false} className="h-full min-w-0 flex-1 bg-transparent pl-px font-semibold outline-none" />
                {!editing && <button type="button" onClick={() => setSlug(randomSlug())} aria-label="Suggest another name" className="mr-1 grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-sunken hover:text-ink"><DiceIcon width={16} height={16} /></button>}
              </div>
              {editing ? status("Short links can't be renamed, so links you've shared keep working.", "muted") : errors.slug ? status(errors.slug, "error") : slugCheck.state === "error" ? status(slugCheck.message, "error") : slugCheck.state === "ok" ? status(<><CheckIcon width={14} height={14} />Available. Once it&rsquo;s yours, no one else can ever use it.</>, "ok") : null}
            </div>

            <div>
              <p className="mb-2 flex text-xs font-semibold text-muted-foreground">How it looks when shared{(preview?.siteName || destHost) && <span className="ml-auto font-normal">From {preview?.siteName ?? destHost}</span>}</p>
              <div className="flex overflow-hidden rounded-xl shadow-[inset_0_0_0_1px_var(--line)]">
                {preview?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- remote preview images can come from any host
                  <img src={preview.image} alt="" referrerPolicy="no-referrer" className="w-[112px] shrink-0 object-cover" />
                ) : (
                  <div className="grid w-[112px] shrink-0 place-items-center bg-sunken text-[11.5px] text-muted-foreground">{destCheck.state === "checking" ? "Loading…" : "No image"}</div>
                )}
                <div className="min-w-0 px-3.5 py-2.5 text-[13px]">
                  <b className="line-clamp-1 font-semibold">{cardTitle}</b>
                  {cardText && <p className="line-clamp-2 text-muted-foreground">{cardText}</p>}
                  <p className="text-xs text-muted-foreground">{shortUrl}</p>
                </div>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">Options</p>
              <div className="rounded-xl shadow-[inset_0_0_0_1px_var(--line)]">
                <OptionRow icon={<TagIcon width={16} height={16} />} label="Tags" summary={tagList.length ? tagList.join(", ") : "None"} open={openRow === "tags"} onToggle={(o) => setOpenRow(o ? "tags" : null)}>
                  <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="events, print" aria-label="Tags, separated by commas" className="h-9 w-full rounded-[9px] bg-surface px-2.5 text-sm shadow-[inset_0_0_0_1px_var(--line-2)] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--ink)]" />
                  {tagList.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">{tagList.map((t) => <span key={t} className="inline-flex h-[22px] items-center gap-[5px] rounded-full px-2 text-xs text-ink-2 shadow-[inset_0_0_0_1px_var(--line-2)]"><i className="size-1.5 rounded-[2px]" style={{ background: tagColor(t) }} />{t}</span>)}</div>
                  )}
                </OptionRow>
                <OptionRow icon={<ClockIcon width={16} height={16} />} label="Expiry date" toggle open={useExpiry} onToggle={setUseExpiry}>
                  <input type="datetime-local" value={expiry} onChange={(e) => setExpiry(e.target.value)} aria-label="Expiry date and time" className="h-9 w-full rounded-[9px] bg-surface px-2.5 text-sm shadow-[inset_0_0_0_1px_var(--line-2)] outline-none" />
                  {errors.expiresAt && <p className="mt-1 text-[12.5px] text-danger">{errors.expiresAt}</p>}
                </OptionRow>
                <OptionRow icon={<LockIcon width={16} height={16} />} label="Password" toggle open={usePassword} onToggle={setUsePassword}>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={link?.hasPassword ? "Leave empty to keep it" : "At least 4 characters"} aria-label="Link password" autoComplete="new-password" className="h-9 w-full rounded-[9px] bg-surface px-2.5 text-sm shadow-[inset_0_0_0_1px_var(--line-2)] outline-none" />
                  <p className="mt-1 text-xs text-muted-foreground">{errors.password ?? "Keeps casual visitors out. It isn’t strong security."}</p>
                </OptionRow>
                <OptionRow icon={<UtmIcon width={16} height={16} />} label="Campaign tags" toggle open={useUtm} onToggle={setUseUtm}>
                  <div className="grid gap-1.5">
                    {UTM.map((k) => (
                      <input key={k} value={utm[k]} onChange={(e) => setUtm({ ...utm, [k]: e.target.value })} aria-label={k} placeholder={{ utm_source: "Source, like instagram", utm_medium: "Medium, like social", utm_campaign: "Campaign, like winter" }[k]} className="h-9 rounded-[9px] bg-surface px-2.5 text-sm shadow-[inset_0_0_0_1px_var(--line-2)] outline-none" />
                    ))}
                  </div>
                </OptionRow>
                <OptionRow icon={<ShareIcon width={16} height={16} />} label="Custom social preview" toggle open={showPreviewFields} onToggle={(o) => { setShowPreviewFields(o); if (!o) { setPreviewTitle(""); setPreviewDescription(""); } }}>
                  <div className="grid gap-1.5">
                    <input value={previewTitle} onChange={(e) => setPreviewTitle(e.target.value)} placeholder={preview?.title ?? "Title chat apps show"} aria-label="Preview title" maxLength={200} className="h-9 rounded-[9px] bg-surface px-2.5 text-sm shadow-[inset_0_0_0_1px_var(--line-2)] outline-none" />
                    <input value={previewDescription} onChange={(e) => setPreviewDescription(e.target.value)} placeholder={preview?.description ?? "Description chat apps show"} aria-label="Preview description" maxLength={300} className="h-9 rounded-[9px] bg-surface px-2.5 text-sm shadow-[inset_0_0_0_1px_var(--line-2)] outline-none" />
                  </div>
                </OptionRow>
                <OptionRow icon={<RedirectIcon width={16} height={16} />} label="Permanent redirect" toggle open={permanent} onToggle={setPermanent} />
              </div>
            </div>
            {errors.form && <p className="text-sm text-danger">{errors.form}</p>}
          </div>

          <footer className="flex items-center gap-2 border-t px-4 py-3 pl-[22px]">
            <span className="grid size-[34px] place-items-center rounded-lg bg-white text-[#141416] shadow-[inset_0_0_0_1px_var(--line-2)]" aria-hidden><QrSmallIcon width={20} height={20} /></span>
            <small className="mr-auto text-[12.5px] text-muted-foreground">{editing ? "Changes apply straight away" : "QR code ready once saved"}</small>
            <Button type="button" variant="outline" onClick={close}>Cancel</Button>
            <Button type="submit" variant="brand" disabled={saving || destCheck.state === "error" || (!editing && slugCheck.state === "error")}>
              {saving && <Loader2 className="animate-spin" aria-hidden />}
              {editing ? "Save" : "Create link"}
            </Button>
          </footer>
        </form>
      </SheetContent>
    </Sheet>
  );
}
