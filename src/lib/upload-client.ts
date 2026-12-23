export type UploadedImage = { id: string; url: string; width: number; height: number };

/** Sends an image to /api/uploads; resolves with the stored image or a readable error. */
export async function uploadImageFile(file: File, purpose: string): Promise<{ ok: true; image: UploadedImage } | { ok: false; error: string }> {
  const body = new FormData();
  body.set("file", file);
  body.set("purpose", purpose);
  const res = await fetch("/api/uploads", { method: "POST", body }).catch(() => null);
  if (!res) return { ok: false, error: "Couldn't reach Ruka. Check your connection." };
  const data = await res.json().catch(() => ({}));
  return res.ok ? { ok: true, image: data as UploadedImage } : { ok: false, error: data.error ?? "Upload failed. Try again." };
}
