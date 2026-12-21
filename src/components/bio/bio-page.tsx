import type { CSSProperties } from "react";
import { Globe, Mail } from "lucide-react";
import type { Block, PageDocument } from "@/lib/pages/document";
import { embedUrl } from "@/lib/pages/embeds";
import { pageFontFamily } from "@/lib/pages/font-family";
import { visibleBlocks, type BioRefs } from "@/lib/pages/visibility";
import { backgroundStyle, buttonStyle, SHAPE_RADIUS } from "@/lib/pages/style";
import { effectiveTheme } from "@/lib/pages/themes";
import { ClickToPlay, SensitiveGate } from "./bio-interactive";

export type { BioRefs };

const SOCIAL_LABEL: Record<string, string> = {
  instagram: "IG", tiktok: "TT", youtube: "YT", x: "X", threads: "@", bluesky: "BS", facebook: "f", linkedin: "in",
  github: "GH", twitch: "TV", discord: "DC", spotify: "SP",
};
const SOCIAL_NAME: Record<string, string> = {
  instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", x: "X", threads: "Threads", bluesky: "Bluesky", facebook: "Facebook",
  linkedin: "LinkedIn", github: "GitHub", twitch: "Twitch", discord: "Discord", spotify: "Spotify", email: "Email", website: "Website",
};

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "•";
}

/** Renders a Page document. Used by the public /@handle page and the editor preview. */
export function BioPage({ doc, refs, preview = false, now }: { doc: PageDocument; refs: BioRefs; preview?: boolean; now?: number }) {
  const t = effectiveTheme(doc);
  const p = t.palette;
  const btn = buttonStyle(t.buttonStyle, t.buttonShape, p, t.glassAlpha);
  const card: CSSProperties = { ...btn, borderRadius: Math.min(SHAPE_RADIUS[t.buttonShape], 22) };
  const avatar = doc.profile.avatarUploadId ? refs.images[doc.profile.avatarUploadId] : null;
  const cover = doc.profile.coverUploadId ? refs.images[doc.profile.coverUploadId] : null;
  const blocks = visibleBlocks(doc.blocks, refs, now);
  const grid = doc.layout === "grid";
  const animated = t.background.kind === "animated";

  const renderBlock = (b: Block) => {
    const inner = (() => {
      switch (b.type) {
        case "link": {
          const thumb = b.thumbnailUploadId ? refs.images[b.thumbnailUploadId] : null;
          const href = preview ? undefined : refs.links[b.linkId]?.href;
          if (b.featured) {
            return (
              <a href={href} className="flex flex-col gap-3 p-2.5 pb-4 text-center font-semibold transition-transform hover:-translate-y-0.5 motion-reduce:transform-none" style={card}>
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element -- uploaded images, already resized
                  <img src={thumb} alt="" className="aspect-[16/9] w-full object-cover" style={{ borderRadius: Math.max(0, Math.min(SHAPE_RADIUS[t.buttonShape], 22) - 6) }} />
                ) : null}
                <span className="px-2 text-[17px]">{b.label}</span>
              </a>
            );
          }
          return (
            <a href={href} className="flex min-h-[56px] items-center justify-center gap-3 px-5 py-3.5 text-center text-[16px] font-semibold transition-transform hover:-translate-y-0.5 motion-reduce:transform-none" style={btn}>
              {thumb && (
                // eslint-disable-next-line @next/next/no-img-element -- uploaded images, already resized
                <img src={thumb} alt="" className="-my-1.5 -ml-2.5 size-9 shrink-0 object-cover" style={{ borderRadius: Math.min(SHAPE_RADIUS[t.buttonShape], 10) }} />
              )}
              <span className="flex-1">{b.label}</span>
            </a>
          );
        }
        case "heading":
          return <h2 className="pt-3 text-center text-lg font-bold">{b.text}</h2>;
        case "text":
          return <p className="text-center text-[15px] leading-relaxed whitespace-pre-line" style={{ color: p.mutedText }}>{b.text}</p>;
        case "social":
          return (
            <ul className="flex flex-wrap justify-center gap-2.5">
              {b.items.map((item, i) => {
                const href = item.platform === "email" ? `mailto:${item.url.replace(/^mailto:/, "")}` : item.url;
                return (
                  <li key={i}>
                    <a href={preview ? undefined : href} rel="me noopener" target="_blank" aria-label={SOCIAL_NAME[item.platform]} className="grid size-11 place-items-center text-[12px] font-bold" style={{ ...btn, borderRadius: 999, padding: 0 }}>
                      {item.platform === "email" ? <Mail className="size-[18px]" aria-hidden /> : item.platform === "website" ? <Globe className="size-[18px]" aria-hidden /> : <span aria-hidden>{SOCIAL_LABEL[item.platform]}</span>}
                    </a>
                  </li>
                );
              })}
            </ul>
          );
        case "embed": {
          const src = embedUrl(b.provider, b.url);
          return src ? <ClickToPlay src={src} title={`${SOCIAL_NAME[b.provider]} player`} provider={b.provider} style={card} /> : null;
        }
        case "image": {
          const url = refs.images[b.uploadId];
          if (!url) return null;
          // eslint-disable-next-line @next/next/no-img-element -- uploaded images, already resized
          const img = <img src={url} alt={b.alt} className="w-full object-cover" style={{ borderRadius: card.borderRadius }} />;
          const href = b.linkId && !preview ? refs.links[b.linkId]?.href : undefined;
          return href ? <a href={href}>{img}</a> : img;
        }
      }
    })();
    if (!inner) return null;
    const wide = grid && (b.type !== "link" || b.featured);
    return (
      <li key={b.id} className={wide ? "col-span-2" : undefined}>
        {b.sensitive ? <SensitiveGate style={card}>{inner}</SensitiveGate> : inner}
      </li>
    );
  };

  return (
    <div
      className={`relative flex ${preview ? "min-h-full" : "min-h-screen"} flex-col items-center ${animated ? "motion-safe:animate-[ruka-drift_18s_ease-in-out_infinite]" : ""}`}
      style={{ ...backgroundStyle(t.background, refs.images), color: p.text, fontFamily: pageFontFamily[t.fontId] }}
    >
      {doc.layout === "hero" && cover && (
        // eslint-disable-next-line @next/next/no-img-element -- uploaded images, already resized
        <img src={cover} alt="" className="h-44 w-full object-cover sm:h-56" />
      )}
      <main className={`flex w-full max-w-[580px] flex-col items-center gap-3 px-5 pb-10 ${doc.layout === "hero" && cover ? "-mt-12" : "pt-14"}`}>
        {t.avatarShape !== "hidden" && (
          avatar ? (
            // eslint-disable-next-line @next/next/no-img-element -- uploaded images, already resized
            <img src={avatar} alt="" className="size-24 object-cover" style={{ borderRadius: t.avatarShape === "circle" ? 999 : t.avatarShape === "rounded" ? 22 : 0, boxShadow: doc.layout === "hero" ? `0 0 0 4px ${p.background}` : undefined }} />
          ) : (
            <span aria-hidden className="grid size-24 place-items-center text-3xl font-bold" style={{ background: p.accent, color: p.accentText, borderRadius: t.avatarShape === "circle" ? 999 : t.avatarShape === "rounded" ? 22 : 0 }}>
              {initials(doc.profile.displayName)}
            </span>
          )
        )}
        {doc.profile.displayName && <h1 className="mt-1 text-center text-[28px] leading-tight font-bold">{doc.profile.displayName}</h1>}
        {doc.profile.bio && <p className="max-w-[440px] text-center text-[15px] leading-relaxed" style={{ color: p.mutedText }}>{doc.profile.bio}</p>}
        <ul className={grid ? "mt-3 grid w-full grid-cols-2 gap-3" : "mt-3 flex w-full flex-col gap-3"}>{blocks.map(renderBlock)}</ul>
        {doc.showFooter && (
          <a href={preview ? undefined : "/"} className="mt-8 text-[13px] font-medium opacity-70 hover:opacity-100" style={{ color: p.text }}>
            Made with Ruka
          </a>
        )}
      </main>
    </div>
  );
}
