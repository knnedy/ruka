"use client";

import { Check, TriangleAlert, Wand2 } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { contrast, blend } from "@/lib/color/contrast";
import type { PageBackground, PageDocument } from "@/lib/pages/document";
import { pageFontFamily } from "@/lib/pages/font-family";
import { backgroundStyle, buttonStyle } from "@/lib/pages/style";
import { checkPageContrast, effectiveTheme, pageFonts, pageThemes, type ButtonShape, type ButtonStyle, type ContrastIssue, type PageFontId, type ThemePalette } from "@/lib/pages/themes";
import { ImagePicker } from "./image-picker";

type Overrides = NonNullable<PageDocument["theme"]["overrides"]>;
type Props = {
  doc: PageDocument;
  update: (change: (d: PageDocument) => PageDocument) => void;
  warnings: ContrastIssue[];
  images: Record<string, string>;
  setImages: React.Dispatch<React.SetStateAction<Record<string, string>>>;
};

function Section({ title, children, hint }: { title: string; children: React.ReactNode; hint?: string }) {
  return (
    <section className="flex flex-col gap-2.5 border-b px-4 py-4 last:border-b-0">
      <h3 className="flex text-[13.5px] font-bold">{title}{hint && <small className="ml-auto font-medium text-muted-foreground">{hint}</small>}</h3>
      {children}
    </section>
  );
}

function Choice({ on, onClick, children, label }: { on: boolean; onClick: () => void; children: React.ReactNode; label: string }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={cn("flex flex-col items-center gap-1.5 rounded-[10px] border border-line-2 bg-surface px-1 pt-2 pb-1.5 text-[12px] font-semibold text-ink-2", on && "border-ink text-ink shadow-[0_0_0_1px_var(--ink)]")}>
      {children}
      {label}
    </button>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = `color-${label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <label htmlFor={id} className="flex items-center gap-2 text-[13px]">
      <input id={id} type="color" value={value} onChange={(e) => onChange(e.target.value)} className="size-8 shrink-0 cursor-pointer rounded-md border border-line-2 bg-transparent p-0.5" />
      <span className="flex-1">{label}</span>
      <code className="text-[12px] text-muted-foreground">{value}</code>
    </label>
  );
}

const STYLES: ButtonStyle[] = ["fill", "outline", "soft", "shadow", "glass"];
const SHAPES: ButtonShape[] = ["square", "rounded", "pill"];
const BG_KINDS: { kind: PageBackground["kind"]; label: string }[] = [
  { kind: "solid", label: "Colour" }, { kind: "gradient", label: "Gradient" }, { kind: "mesh", label: "Mesh" },
  { kind: "image", label: "Image" }, { kind: "pattern", label: "Pattern" }, { kind: "animated", label: "Motion" },
];

/** Dominant colour of an image, read in the browser; null if it can't be read. */
async function dominantColor(url: string): Promise<string | null> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = url;
  await img.decode().catch(() => null);
  if (!img.naturalWidth) return null;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, 32, 32);
  const data = ctx.getImageData(0, 0, 32, 32).data;
  let best = { score: -1, rgb: [0, 0, 0] };
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    const score = sat * (1 - Math.abs(max / 255 - 0.6));
    if (score > best.score) best = { score, rgb: [r, g, b] };
  }
  return `#${best.rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** A readable palette from one brand colour: darken it until white text passes AA. */
function paletteFrom(hex: string): Partial<ThemePalette> {
  let accent = hex;
  for (let i = 0; i < 20 && contrast("#ffffff", accent) < 4.6; i++) accent = blend("#000000", accent, 0.08);
  const background = blend("#ffffff", hex, 0.88);
  let text = blend("#000000", hex, 0.82);
  for (let i = 0; i < 10 && contrast(text, background) < 7; i++) text = blend("#000000", text, 0.2);
  return { background, surface: "#ffffff", text, mutedText: blend(background, text, 0.25), accent, accentText: "#ffffff" };
}

export function DesignPanel({ doc, update, images, setImages }: Props) {
  const t = effectiveTheme(doc);
  const o = doc.theme.overrides ?? {};
  const issues = checkPageContrast(t);
  const setOverrides = (patch: Partial<Overrides>) => update((d) => ({ ...d, theme: { ...d.theme, overrides: { ...(d.theme.overrides ?? {}), ...patch } } }));
  const setPalette = (patch: Partial<ThemePalette>) => setOverrides({ palette: { ...(o.palette ?? {}), light: { ...(o.palette?.light ?? {}), ...patch } } });
  const setBackground = (bg: PageBackground) => setOverrides({ background: bg });
  const bg = t.background;
  const avatarUrl = doc.profile.avatarUploadId ? images[doc.profile.avatarUploadId] : null;

  function switchBackground(kind: PageBackground["kind"]) {
    const p = t.palette;
    const next: Record<PageBackground["kind"], PageBackground> = {
      solid: { kind: "solid", color: p.background },
      gradient: { kind: "gradient", from: p.background, to: p.accent, angle: 165 },
      mesh: { kind: "mesh", colors: [p.background, p.accent, p.surface] },
      image: { kind: "image", uploadId: "", blur: 0, overlay: "#000000", overlayOpacity: 0.35 },
      pattern: { kind: "pattern", pattern: "dots", color: p.text, base: p.background },
      animated: { kind: "animated", colors: [p.background, p.accent, p.surface] },
    };
    setBackground(next[kind]);
  }

  return (
    <div>
      <Section title="Theme" hint="12 themes">
        <div className="grid grid-cols-4 gap-2.5">
          {pageThemes.map((theme) => {
            const on = doc.theme.baseThemeId === theme.id;
            const b = buttonStyle(theme.buttonStyle, theme.buttonShape, theme.palette, (theme as { glassAlpha?: number }).glassAlpha);
            return (
              <button key={theme.id} type="button" aria-pressed={on} onClick={() => update((d) => ({ ...d, theme: { ...d.theme, baseThemeId: theme.id, overrides: {} } }))} className="text-center text-[12px] font-semibold text-ink-2">
                <span className={cn("mb-1 flex aspect-[3/4] flex-col items-center gap-1 overflow-hidden rounded-xl px-1.5 pt-2.5 shadow-[0_0_0_1px_var(--line)]", on && "shadow-[0_0_0_2px_var(--surface),0_0_0_4px_var(--brand)]")} style={{ ...backgroundStyle(theme.background, {}), color: theme.palette.text }}>
                  <span className="size-4 shrink-0 rounded-full" style={{ background: theme.palette.accent }} />
                  <span className="text-[11px] leading-tight" style={{ fontFamily: pageFontFamily[theme.fontId] }}>Amina</span>
                  {[0, 1, 2].map((i) => <span key={i} className="h-2 w-full shrink-0" style={{ ...b, borderRadius: Math.min(Number(b.borderRadius), 8), boxShadow: undefined, padding: 0 }} />)}
                </span>
                {theme.name}
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Background">
        <div className="grid grid-cols-3 gap-1.5">
          {BG_KINDS.map(({ kind, label }) => (
            <Choice key={kind} label={label} on={bg.kind === kind} onClick={() => switchBackground(kind)}>
              <span className="h-5 w-4/5 rounded-md" style={backgroundStyle(kind === bg.kind ? bg : { kind: "solid", color: "#d8d8d3" }, images)} />
            </Choice>
          ))}
        </div>
        {bg.kind === "solid" && <ColorField label="Colour" value={bg.color} onChange={(color) => setBackground({ ...bg, color })} />}
        {bg.kind === "gradient" && (
          <>
            <ColorField label="From" value={bg.from} onChange={(from) => setBackground({ ...bg, from })} />
            <ColorField label="To" value={bg.to} onChange={(to) => setBackground({ ...bg, to })} />
            <label className="flex items-center gap-3 text-[13px]">Angle<input type="range" min={0} max={360} value={bg.angle} onChange={(e) => setBackground({ ...bg, angle: Number(e.target.value) })} className="flex-1 accent-ink" /><code className="w-10 text-right text-[12px] text-muted-foreground">{bg.angle}°</code></label>
          </>
        )}
        {(bg.kind === "mesh" || bg.kind === "animated") && bg.colors.map((c, i) => (
          <ColorField key={i} label={`Colour ${i + 1}`} value={c} onChange={(v) => setBackground({ ...bg, colors: bg.colors.map((x, j) => (j === i ? v : x)) })} />
        ))}
        {bg.kind === "pattern" && (
          <>
            <div className="grid grid-cols-4 gap-1.5">
              {(["dots", "grid", "grain", "waves"] as const).map((pt) => <Choice key={pt} label={pt[0].toUpperCase() + pt.slice(1)} on={bg.pattern === pt} onClick={() => setBackground({ ...bg, pattern: pt })}><span className="h-5 w-4/5 rounded-md" style={backgroundStyle({ ...bg, pattern: pt }, images)} /></Choice>)}
            </div>
            <ColorField label="Base" value={bg.base} onChange={(base) => setBackground({ ...bg, base })} />
            <ColorField label="Pattern" value={bg.color} onChange={(color) => setBackground({ ...bg, color })} />
          </>
        )}
        {bg.kind === "image" && (
          <>
            <ImagePicker label="Background image" purpose="background" value={bg.uploadId || null} images={images} setImages={setImages} onChange={(id) => setBackground({ ...bg, uploadId: id ?? "" })} />
            <ColorField label="Tint" value={bg.overlay} onChange={(overlay) => setBackground({ ...bg, overlay })} />
            <label className="flex items-center gap-3 text-[13px]">Tint strength<input type="range" min={0} max={0.9} step={0.05} value={bg.overlayOpacity} onChange={(e) => setBackground({ ...bg, overlayOpacity: Number(e.target.value) })} className="flex-1 accent-ink" /></label>
          </>
        )}
      </Section>

      <Section title="Buttons">
        <div className="grid grid-cols-5 gap-1.5">
          {STYLES.map((s) => (
            <Choice key={s} label={s[0].toUpperCase() + s.slice(1)} on={t.buttonStyle === s} onClick={() => setOverrides({ buttonStyle: s })}>
              <span className="h-4 w-4/5" style={{ ...buttonStyle(s, "rounded", { ...t.palette, text: "#17171a", accent: "#17171a", accentText: "#fff", surface: "#ffffff" }, 0.5), borderRadius: 5, boxShadow: s === "shadow" ? "2px 2px 0 #17171a" : undefined }} />
            </Choice>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {SHAPES.map((s) => (
            <Choice key={s} label={s[0].toUpperCase() + s.slice(1)} on={t.buttonShape === s} onClick={() => setOverrides({ buttonShape: s })}>
              <span className="h-4 w-3/5 border-2 border-current" style={{ borderRadius: s === "square" ? 0 : s === "rounded" ? 5 : 999 }} />
            </Choice>
          ))}
        </div>
      </Section>

      <Section title="Font">
        <div className="grid grid-cols-3 gap-1.5">
          {(Object.keys(pageFonts) as PageFontId[]).map((f) => (
            <Choice key={f} label={pageFonts[f].label} on={t.fontId === f} onClick={() => setOverrides({ fontId: f })}>
              <span className="text-lg leading-none" style={{ fontFamily: pageFontFamily[f] }}>Aa</span>
            </Choice>
          ))}
        </div>
      </Section>

      <Section title="Colours">
        <ColorField label="Text" value={t.palette.text} onChange={(text) => setPalette({ text })} />
        <ColorField label="Button" value={t.palette.accent} onChange={(accent) => setPalette({ accent })} />
        <ColorField label="Button text" value={t.palette.accentText} onChange={(accentText) => setPalette({ accentText })} />
        <ColorField label="Cards and soft buttons" value={t.palette.surface} onChange={(surface) => setPalette({ surface })} />
        {avatarUrl && (
          <Button type="button" size="sm" variant="outline" className="self-start" onClick={async () => {
            const c = await dominantColor(avatarUrl);
            if (c) setOverrides({ palette: { light: paletteFrom(c) }, background: { kind: "solid", color: paletteFrom(c).background as string } });
          }}>
            <Wand2 />Colours from my photo
          </Button>
        )}
      </Section>

      <Section title="Photo and layout">
        <div className="grid grid-cols-4 gap-1.5">
          {(["circle", "rounded", "square", "hidden"] as const).map((s) => (
            <Choice key={s} label={s[0].toUpperCase() + s.slice(1)} on={t.avatarShape === s} onClick={() => setOverrides({ avatarShape: s })}>
              <span className={cn("size-5 bg-ink-2", s === "circle" && "rounded-full", s === "rounded" && "rounded-[6px]", s === "hidden" && "bg-transparent outline-1 outline-dashed outline-line-2")} />
            </Choice>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {(["list", "grid", "hero"] as const).map((l) => (
            <Choice key={l} label={{ list: "List", grid: "Grid", hero: "Cover photo" }[l]} on={doc.layout === l} onClick={() => update((d) => ({ ...d, layout: l }))}>
              <span className="flex h-5 w-3/5 flex-col gap-0.5">{l === "grid" ? <span className="grid flex-1 grid-cols-2 gap-0.5"><i className="rounded-sm bg-line-2" /><i className="rounded-sm bg-line-2" /></span> : l === "hero" ? <i className="flex-1 rounded-sm bg-line-2" /> : <><i className="flex-1 rounded-sm bg-line-2" /><i className="flex-1 rounded-sm bg-line-2" /></>}</span>
            </Choice>
          ))}
        </div>
        {doc.layout === "hero" && <ImagePicker label="Cover photo" purpose="cover" value={doc.profile.coverUploadId} images={images} setImages={setImages} onChange={(id) => update((d) => ({ ...d, profile: { ...d.profile, coverUploadId: id } }))} />}
      </Section>

      <div className={cn("m-4 flex gap-2.5 rounded-xl p-3 text-[13px]", issues.length ? "bg-warn/12 text-ink" : "bg-sunken text-ink-2")} role="status">
        {issues.length ? <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden /> : <Check className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />}
        <div>
          <b className="block text-ink">{issues.length ? "Some text may be hard to read" : "Easy for everyone to read"}</b>
          {issues.length ? `Check: ${[...new Set(issues.map((i) => i.pair))].join(", ")} (lowest ${Math.min(...issues.map((i) => i.ratio)).toFixed(1)}:1, needs 4.5:1). You can still publish.` : "Every text and button colour passes the WCAG AA contrast check."}
        </div>
      </div>
    </div>
  );
}
