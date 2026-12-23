import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { LogoMark } from "@/components/ruka/logo";
import type { Block, PageDocument } from "@/lib/pages/document";
import { embedUrl } from "@/lib/pages/embeds";
import { pageFontFamily } from "@/lib/pages/font-family";
import { tileSize } from "@/lib/pages/layout";
import { visibleBlocks, type BioRefs } from "@/lib/pages/visibility";
import { backgroundStyle, buttonStyle, GRAIN, SHAPE_RADIUS, titleStyle } from "@/lib/pages/style";
import { effectiveTheme } from "@/lib/pages/themes";
import { ClickToPlay, SensitiveGate, SiteIcon } from "./bio-interactive";
import { platformForHost, SocialGlyph } from "./social-glyph";

export type { BioRefs };

const SOCIAL_NAME: Record<string, string> = {
  instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", x: "X", threads: "Threads", bluesky: "Bluesky", facebook: "Facebook",
  linkedin: "LinkedIn", github: "GitHub", twitch: "Twitch", discord: "Discord", spotify: "Spotify", email: "Email", website: "Website",
};

/** Lets the editor pick Blocks on the preview. "profile" selects the header. */
export type PreviewSelection = { selected: string | null; onSelect: (target: string) => void; tools?: ReactNode };

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "•";
}

/** Renders a Page document. Used by the public /@handle page and the editor preview. */
export function BioPage({ doc, refs, preview = false, now, selection }: { doc: PageDocument; refs: BioRefs; preview?: boolean; now?: number; selection?: PreviewSelection }) {
  const t = effectiveTheme(doc);
  const p = t.palette;
  const btn = buttonStyle(t.buttonStyle, t.buttonShape, p, t.glassAlpha, t.button);
  const radius = Math.min(SHAPE_RADIUS[t.buttonShape], 22);
  const card: CSSProperties = { ...btn, borderRadius: radius, textTransform: undefined, letterSpacing: undefined, fontSize: undefined };
  const heading = titleStyle(pageFontFamily[t.titleFontId], t.title);
  const scale = t.title?.scale ?? 1;
  const left = t.button?.align === "left";
  const tile = t.button?.tile !== false;
  const ring = t.avatarRing ? `0 0 0 3px ${p.background}, 0 0 0 5px ${p.accent}` : undefined;
  const leadRadius = t.buttonShape === "square" ? 0 : t.buttonShape === "pill" ? 999 : 10;
  const avatar = doc.profile.avatarUploadId ? refs.images[doc.profile.avatarUploadId] : null;
  const cover = doc.profile.coverUploadId ? refs.images[doc.profile.coverUploadId] : null;
  const blocks = visibleBlocks(doc.blocks, refs, now);
  const grid = doc.layout === "grid";
  const hero = doc.layout === "hero" && cover;
  const animated = t.background.kind === "animated";
  const lift = "transition-transform hover:-translate-y-0.5 motion-reduce:transform-none";

  // Photo first, then the site's icon, then a mark for the platform or a globe.
  const lead = (thumb: string | null, ref: BioRefs["links"][string] | undefined, size = "size-10") => {
    const glyph = <SocialGlyph platform={platformForHost(ref?.host)} className={`size-5 ${tile ? "text-[#141416]" : ""}`} />;
    if (!tile && !thumb) return <span className={`grid ${size} shrink-0 place-items-center`}>{ref?.icon ? <SiteIcon src={ref.icon} fallback={glyph} className="size-5" /> : glyph}</span>;
    return (
      <span className={`grid ${size} shrink-0 place-items-center overflow-hidden bg-white`} style={{ borderRadius: leadRadius }}>
        {thumb ? (
          // eslint-disable-next-line @next/next/no-img-element -- uploaded images, already resized
          <img src={thumb} alt="" className="size-full object-cover" />
        ) : ref?.icon ? <SiteIcon src={ref.icon} fallback={glyph} className="size-5" /> : glyph}
      </span>
    );
  };

  const linkBlock = (b: Extract<Block, { type: "link" }>) => {
    const ref = refs.links[b.linkId];
    const thumb = b.thumbnailUploadId ? refs.images[b.thumbnailUploadId] ?? null : null;
    const href = preview ? undefined : ref?.href;
    const host = ref?.host ? <small className="block truncate text-[12px] font-medium opacity-65">{ref.host}</small> : null;

    if (grid) {
      const size = tileSize(b);
      if (size === "large" && thumb) {
        return (
          <a href={href} className={`relative block aspect-[5/4] overflow-hidden ${lift}`} style={{ ...card, padding: 0 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- uploaded images, already resized */}
            <img src={thumb} alt="" className="absolute inset-0 size-full object-cover" />
            <span className="absolute inset-x-2.5 bottom-2.5 flex items-center gap-2 bg-white/85 px-3.5 py-2.5 text-left text-[#141416] backdrop-blur-md" style={{ borderRadius: Math.max(0, Math.min(radius - 8, 14)) }}>
              <span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-semibold">{b.label}</b>{ref?.host && <small className="block truncate text-[12px] text-[#55555c]">{ref.host}</small>}</span>
              <ArrowUpRight className="size-4 shrink-0" aria-hidden />
            </span>
          </a>
        );
      }
      if (size === "wide") {
        return (
          <a href={href} className={`flex min-h-[72px] items-center gap-3 p-3 text-left ${lift}`} style={card}>
            {lead(thumb, ref)}
            <span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-semibold">{b.label}</b>{host}</span>
            <ArrowUpRight className="size-4 shrink-0 opacity-60" aria-hidden />
          </a>
        );
      }
      return (
        <a href={href} className={`flex ${size === "large" ? "aspect-[2/1]" : "aspect-square"} flex-col justify-between gap-2 p-3 text-left ${lift}`} style={card}>
          {lead(thumb, ref, size === "large" ? "size-12" : "size-10")}
          <span className="min-w-0"><b className={`line-clamp-2 font-semibold wrap-anywhere ${size === "large" ? "text-[17px]" : "text-[13.5px] leading-snug"}`}>{b.label}</b>{host}</span>
        </a>
      );
    }

    if (b.featured) {
      return (
        <a href={href} className={`flex flex-col gap-3 p-2.5 pb-4 text-center ${lift}`} style={card}>
          {thumb && (
            // eslint-disable-next-line @next/next/no-img-element -- uploaded images, already resized
            <img src={thumb} alt="" className="aspect-[16/9] w-full object-cover" style={{ borderRadius: Math.max(0, radius - 6) }} />
          )}
          <span className="px-2"><b className="block text-[17px] font-semibold">{b.label}</b>{host}</span>
        </a>
      );
    }
    return (
      <a href={href} className={`flex min-h-[56px] items-center gap-3 p-2 text-[16px] font-semibold ${lift}`} style={btn}>
        {lead(thumb, ref)}
        <span className={`line-clamp-2 min-w-0 flex-1 leading-snug ${left ? "text-left" : "text-center"}`}>{b.label}</span>
        {left ? <ArrowUpRight className="mr-2 size-[18px] shrink-0 opacity-60" aria-hidden /> : <span className="size-10 shrink-0" aria-hidden />}
      </a>
    );
  };

  const renderInner = (b: Block) => {
    switch (b.type) {
      case "link":
        return linkBlock(b);
      case "heading":
        return <h2 className={`pt-3 leading-tight ${grid ? "px-1 text-left" : "text-center"}`} style={{ ...heading, fontSize: `${Math.round(18 * Math.min(scale, 1.3))}px` }}>{b.text}</h2>;
      case "text":
        return <p className={`text-[15px] leading-relaxed whitespace-pre-line ${grid ? "px-1 text-left" : "text-center"}`} style={{ color: p.mutedText }}>{b.text}</p>;
      case "social":
        return (
          <ul className={`flex flex-wrap gap-2.5 ${grid ? "justify-start" : "justify-center"}`}>
            {b.items.map((item, i) => {
              const href = item.platform === "email" ? `mailto:${item.url.replace(/^mailto:/, "")}` : item.url;
              return (
                <li key={i}>
                  <a href={preview ? undefined : href} rel="me noopener" target="_blank" aria-label={SOCIAL_NAME[item.platform]} className="grid size-11 place-items-center" style={{ ...btn, borderRadius: 999, padding: 0, boxShadow: "none" }}>
                    <SocialGlyph platform={item.platform} />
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
        const shape = grid ? { small: "aspect-square", wide: "aspect-[2/1]", large: "aspect-[5/4]" }[tileSize(b)] : "";
        // eslint-disable-next-line @next/next/no-img-element -- uploaded images, already resized
        const img = <img src={url} alt={b.alt} className={`w-full object-cover ${shape}`} style={{ borderRadius: radius }} />;
        const href = b.linkId && !preview ? refs.links[b.linkId]?.href : undefined;
        return href ? <a href={href} className={`block ${lift}`}>{img}</a> : img;
      }
    }
  };

  const selectable = (target: string, className: string, content: ReactNode, rounded: number) => {
    if (!selection) return null;
    const on = selection.selected === target;
    return (
      <div
        data-block={target}
        className={`relative cursor-pointer outline-offset-[3px] ${on ? "outline-2 outline-[#F2542D] outline-solid" : "hover:outline-2 hover:outline-[#F2542D]/45 hover:outline-dashed"} ${className}`}
        style={{ borderRadius: rounded + 3 }}
        onClickCapture={(e) => {
          if ((e.target as HTMLElement).closest("[data-tools]")) return;
          e.preventDefault();
          e.stopPropagation();
          selection.onSelect(target);
        }}
      >
        {content}
        {on && selection.tools && target !== "profile" && <div data-tools className="absolute -top-9 right-0 z-10">{selection.tools}</div>}
      </div>
    );
  };

  const renderBlock = (b: Block) => {
    const inner = renderInner(b);
    if (!inner) return null;
    const content = b.sensitive ? <SensitiveGate style={card}>{inner}</SensitiveGate> : inner;
    const span = grid && tileSize(b) !== "small" ? "col-span-2" : undefined;
    return <li key={b.id} className={span}>{selectable(b.id, "", content, radius) ?? content}</li>;
  };

  const header = (
    <div className={`flex w-full flex-col gap-3 ${grid ? "items-start px-1 text-left" : "items-center text-center"}`}>
      {t.avatarShape !== "hidden" && (
        avatar ? (
          // eslint-disable-next-line @next/next/no-img-element -- uploaded images, already resized
          <img src={avatar} alt="" className={`${grid ? "size-[72px]" : "size-24"} object-cover`} style={{ borderRadius: t.avatarShape === "circle" ? 999 : t.avatarShape === "rounded" ? 22 : 0, boxShadow: ring ?? (hero ? `0 0 0 4px ${p.background}` : undefined) }} />
        ) : (
          <span aria-hidden className={`grid ${grid ? "size-[72px] text-2xl" : "size-24 text-3xl"} place-items-center font-bold`} style={{ background: p.accent, color: p.accentText, borderRadius: t.avatarShape === "circle" ? 999 : t.avatarShape === "rounded" ? 22 : 0, boxShadow: ring, fontFamily: heading.fontFamily }}>
            {initials(doc.profile.displayName)}
          </span>
        )
      )}
      {doc.profile.displayName && <h1 className="mt-1 leading-[1.05] wrap-anywhere" style={{ ...heading, fontSize: `${Math.round((grid ? 26 : 28) * scale)}px` }}>{doc.profile.displayName}</h1>}
      {doc.profile.bio && <p className="max-w-[440px] text-[15px] leading-relaxed" style={{ color: p.mutedText }}>{doc.profile.bio}</p>}
    </div>
  );

  return (
    <div
      className={`relative flex ${preview ? "min-h-full" : "min-h-screen"} flex-col items-center ${animated ? "motion-safe:animate-[ruka-drift_18s_ease-in-out_infinite]" : ""}`}
      style={{ ...backgroundStyle(t.background, refs.images), color: p.text, fontFamily: pageFontFamily[t.fontId] }}
    >
      {t.glow && <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[440px]" style={{ background: `radial-gradient(52% 60% at 50% 12%, ${t.glow}${t.mood === "dark" ? "33" : "b3"}, transparent)` }} />}
      {t.grain ? <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: GRAIN, opacity: t.grain, mixBlendMode: t.mood === "dark" ? "screen" : "multiply" }} /> : null}
      {hero && (
        // eslint-disable-next-line @next/next/no-img-element -- uploaded images, already resized
        <img src={cover} alt="" className="relative h-44 w-full object-cover sm:h-56" />
      )}
      <main className={`relative flex w-full max-w-[580px] flex-col items-center gap-3 px-5 pb-10 ${hero ? "-mt-12" : grid ? "pt-10" : "pt-14"}`}>
        {selectable("profile", "w-full p-1", header, 14) ?? header}
        <ul className={grid ? "mt-4 grid w-full grid-cols-2 gap-3" : "mt-3 flex w-full flex-col gap-3"}>{blocks.map(renderBlock)}</ul>
        {doc.showFooter && (
          <a href={preview ? undefined : "/"} className="mt-8 flex items-center gap-1.5 text-[13px] font-semibold opacity-70 hover:opacity-100" style={{ color: p.text }}>
            <LogoMark className="h-[11px] w-[15px] text-current" />
            Made with Ruka
          </a>
        )}
      </main>
    </div>
  );
}
