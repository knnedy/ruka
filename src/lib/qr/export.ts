// Browser-only helpers for QR downloads; the SVG must be self-contained to become a PNG.

async function toDataUrl(url: string): Promise<string | null> {
  const res = await fetch(url).catch(() => null);
  if (!res?.ok) return null;
  const blob = await res.blob();
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(typeof r.result === "string" ? r.result : null);
    r.onerror = () => resolve(null);
    r.readAsDataURL(blob);
  });
}

/** Swaps every linked picture for an embedded copy, dropping any that can't be fetched. */
export async function selfContained(svg: string): Promise<string> {
  const hrefs = [...svg.matchAll(/<image href="([^"]+)"/g)].map((m) => m[1]).filter((h) => !h.startsWith("data:"));
  let out = svg;
  for (const href of new Set(hrefs)) {
    const data = await toDataUrl(href.replace(/&amp;/g, "&"));
    out = data ? out.split(`href="${href}"`).join(`href="${data}"`) : out.replace(new RegExp(`<image href="${href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*/>`, "g"), "");
  }
  return out;
}

function svgImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("The QR code couldn't be drawn."));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

async function canvasOf(svg: string, width: number) {
  const img = await svgImage(svg);
  const ratio = (img.naturalHeight || img.height) / (img.naturalWidth || img.width) || 1;
  const canvas = Object.assign(document.createElement("canvas"), { width, height: Math.round(width * ratio) });
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't draw images.");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { canvas, ctx };
}

export async function pngBlob(svg: string, width = 2048): Promise<Blob> {
  const { canvas } = await canvasOf(await selfContained(svg), width);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG failed"))), "image/png"));
}

export function saveBlob(blob: Blob, name: string) {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export async function downloadPng(svg: string, name: string) {
  saveBlob(await pngBlob(svg), `${name}.png`);
}

export async function downloadSvg(svg: string, name: string) {
  saveBlob(new Blob([await selfContained(svg)], { type: "image/svg+xml" }), `${name}.svg`);
}

/** Copies the PNG; false when the browser can't put images on the clipboard. */
export async function copyPng(svg: string): Promise<boolean> {
  try {
    await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob(svg) })]);
    return true;
  } catch {
    return false;
  }
}

/** Reads the code back the way a phone would, at a small size; returns what it says, or null. */
export async function readBack(svg: string, width = 240): Promise<string | null> {
  const [{ default: jsQR }, { ctx, canvas }] = await Promise.all([import("jsqr"), canvasOf(await selfContained(svg), width)]);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return jsQR(data.data, canvas.width, canvas.height)?.data ?? null;
}
