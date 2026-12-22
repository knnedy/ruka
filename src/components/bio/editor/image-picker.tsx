"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { uploadImageFile } from "@/lib/upload-client";

/** Upload or remove one image; the preview updates as soon as the upload returns. */
export function ImagePicker({ label, hint, purpose, value, onChange, images, setImages, round = false }: {
  label: string;
  hint?: string;
  purpose: string;
  value: string | null;
  onChange: (id: string | null) => void;
  images: Record<string, string>;
  setImages: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  round?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const url = value ? images[value] : null;

  async function pick(file: File) {
    setBusy(true);
    setError(null);
    const r = await uploadImageFile(file, purpose);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setImages((m) => ({ ...m, [r.image.id]: r.image.url }));
    onChange(r.image.id);
  }

  return (
    <div className="flex items-center gap-3">
      <span className={cn("grid size-14 shrink-0 place-items-center overflow-hidden bg-sunken text-muted-foreground", round ? "rounded-full" : "rounded-[10px]")}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- uploaded images, already resized
          <img src={url} alt="" className="size-full object-cover" />
        ) : (
          <ImagePlus className="size-5" aria-hidden />
        )}
      </span>
      <div className="flex flex-col gap-1">
        <span className="text-[13px] font-semibold">{label}</span>
        {hint && <span className="text-[12px] text-muted-foreground">{hint}</span>}
        <div className="flex gap-1.5">
          <Button type="button" size="sm" variant="outline" onClick={() => input.current?.click()} disabled={busy}>
            {busy && <Loader2 className="animate-spin" aria-hidden />}
            {url ? "Replace" : "Upload"}
          </Button>
          {url && <Button type="button" size="sm" variant="ghost" onClick={() => onChange(null)}>Remove</Button>}
        </div>
        {error && <p aria-live="polite" className="text-[12.5px] text-danger">{error}</p>}
      </div>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" tabIndex={-1} aria-label={`Upload ${label.toLowerCase()}`} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void pick(f); }} />
    </div>
  );
}
