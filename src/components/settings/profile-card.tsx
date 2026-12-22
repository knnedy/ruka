"use client";

import { useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { updateProfileAction } from "@/app/(app)/settings/actions";
import { cn } from "cn";
import { uploadImageFile } from "@/lib/upload-client";
import { card, field, input, Saved } from "./parts";
import { useAutosave } from "./use-autosave";

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";

export function ProfileCard({ name, email, image }: { name: string; email: string; image: string | null }) {
  const [photo, setPhoto] = useState(image);
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const n = useAutosave(name, (v) => updateProfileAction({ name: v }));

  const upload = async (f: File) => {
    setBusy(true);
    const r = await uploadImageFile(f, "avatar");
    if (!r.ok) { setBusy(false); return void toast(r.error); }
    const saved = await updateProfileAction({ photoUploadId: r.image.id });
    setBusy(false);
    if (!saved.ok) return void toast(saved.error.message);
    setPhoto(r.image.url);
  };
  const remove = async () => {
    const r = await updateProfileAction({ photoUploadId: null });
    if (!r.ok) return void toast(r.error.message);
    setPhoto(null);
  };

  return (
    <div className={card}>
      <div className="flex gap-[18px] p-4 max-sm:flex-col">
        <div className="relative size-[72px] shrink-0">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- a 400px upload Ruka already resized
            <img src={photo} alt="Your photo" className="size-full rounded-full object-cover shadow-[0_0_0_1px_var(--line)]" />
          ) : (
            <span className="grid size-full place-items-center rounded-full bg-ink text-[22px] font-bold text-bg" aria-hidden>{initials(n.value)}</span>
          )}
          <button type="button" onClick={() => file.current?.click()} disabled={busy} aria-label={photo ? "Change photo" : "Add a photo"}
            className="absolute -right-1 -bottom-1 grid size-7 place-items-center rounded-full bg-surface text-ink-2 shadow-[0_0_0_1px_var(--line-2),0_2px_6px_rgb(0_0_0/0.1)] hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Camera className="size-3.5" />}
          </button>
          <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" tabIndex={-1} aria-label="Upload a photo"
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload(f); }} />
        </div>
        <div className="grid min-w-0 flex-1 gap-3">
          <label className="block">
            <span className="mb-1.5 flex items-center gap-2 text-[12.5px] font-semibold text-ink-2">Name <Saved show={n.saved} /></span>
            <span className={field}><input className={input} value={n.value} maxLength={60} autoComplete="name" onChange={(e) => n.setValue(e.target.value)} /></span>
          </label>
          <label className="block">
            <span className="mb-1.5 flex text-[12.5px] font-semibold text-ink-2">Email <span className="ml-auto text-[12px] font-normal text-muted-foreground">Used to sign in</span></span>
            <span className={cn(field, "bg-sunken shadow-[inset_0_0_0_1px_var(--line)]")}><input className={`${input} text-muted-foreground`} value={email} readOnly aria-readonly="true" /></span>
          </label>
          <div className="flex gap-3 text-[12.5px]">
            <button type="button" onClick={() => file.current?.click()} className="font-semibold text-ink-2 underline decoration-line-2 underline-offset-[3px] hover:text-ink">{photo ? "Upload a new photo" : "Add a photo"}</button>
            {photo && <button type="button" onClick={remove} className="font-semibold text-muted-foreground underline decoration-line-2 underline-offset-[3px] hover:text-ink">Remove photo</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
