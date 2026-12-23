"use client";

import { Check, Link2, Lock } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "cn";

const LONG = "www.cafezawadi.co.ke/menus/2026/winter-menu-final-v3.pdf?utm_source=instagram&utm_medium=bio";
const SOURCES = [
  { name: "Instagram", share: 41 },
  { name: "QR scans", share: 23 },
  { name: "WhatsApp", share: 17 },
];
const WEEK = [38, 52, 44, 61, 57, 72, 88];
// Where each next click comes from, and how long after the last one: fixed so server and client agree.
const STREAM = [[0, 1500], [1, 2300], [0, 1700], [2, 2600], [0, 1300], [1, 2100], [2, 1900], [0, 2400]] as const;
const TRAVEL = 1100;

type Geo = { w: number; h: number; d: string; head: string };
type Dot = { id: number; source: number };

/** A long link turns into ruka.to/winter; clicks jump along the arc to the menu and get counted. */
export function HeroDemo() {
  const stage = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [dots, setDots] = useState<Dot[]>([]);
  const [clicks, setClicks] = useState(212);
  const [hit, setHit] = useState<{ source: number; n: number } | null>(null);

  // The arc runs from the short link to the top of the page, measured so it fits any layout.
  useEffect(() => {
    const s = stage.current, p = pill.current, c = page.current;
    if (!s || !p || !c) return;
    const measure = () => {
      const S = s.getBoundingClientRect(), P = p.getBoundingClientRect(), C = c.getBoundingClientRect();
      const sx = P.right - S.left + 6, sy = P.top - S.top + P.height / 2;
      const ex = Math.min(C.right - S.left - 40, Math.max(sx + 70, C.left - S.left + C.width / 2)), ey = C.top - S.top - 12;
      // Leaves the pill rising to the right, comes down onto the page from above.
      const c1x = sx + Math.max(60, (ex - sx) * 0.55), c1y = sy - Math.max(50, (ey - sy) * 0.5);
      const c2x = ex, c2y = ey - Math.max(60, (ey - sy) * 0.6);
      const len = Math.hypot(ex - c2x, ey - c2y) || 1, ux = (ex - c2x) / len, uy = (ey - c2y) / len;
      const wing = (a: number) => `${ex - 11 * (ux * Math.cos(a) - uy * Math.sin(a))} ${ey - 11 * (uy * Math.cos(a) + ux * Math.sin(a))}`;
      setGeo({ w: S.width, h: S.height, d: `M${sx} ${sy}C${c1x} ${c1y} ${c2x} ${c2y} ${ex} ${ey}`, head: `M${wing(0.6)}L${ex} ${ey}L${wing(-0.6)}` });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(s);
    return () => ro.disconnect();
  }, []);

  // Sends clicks while the demo is on screen; none at all under reduced motion.
  useEffect(() => {
    const s = stage.current;
    if (!s || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0, i = 0, id = 0, visible = false;
    const next = (delay: number) => {
      timer = window.setTimeout(() => {
        const [source, gap] = STREAM[i++ % STREAM.length];
        setDots((d) => [...d, { id: id++, source }]);
        next(gap);
      }, delay);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === visible) return;
      visible = e.isIntersecting;
      window.clearTimeout(timer);
      if (visible) next(i === 0 ? 2600 : 900);
    });
    io.observe(s);
    return () => { io.disconnect(); window.clearTimeout(timer); };
  }, []);

  const land = (dot: Dot) => {
    setDots((d) => d.filter((x) => x.id !== dot.id));
    setClicks((n) => n + 1);
    setHit({ source: dot.source, n: dot.id });
  };

  return (
    <div role="img" aria-label={`Example: ${LONG} becomes ruka.to/winter. It opens Café Zawadi's winter menu and has 212 clicks, 41% from Instagram.`}
      className="relative rounded-[24px] bg-surface p-4 shadow-[0_0_0_1px_var(--line),0_30px_70px_-32px_rgb(0_0_0/0.28)] sm:p-6">
      <div className="flex items-center gap-2 rounded-[14px] bg-sunken p-1.5 pl-3.5">
        <Link2 className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <span className="min-w-0 flex-1 truncate text-[13.5px] text-ink-2">{LONG}</span>
        <span className="inline-flex h-9 shrink-0 items-center rounded-[10px] bg-ink px-3.5 text-[13.5px] font-semibold text-bg motion-safe:animate-[ruka-press_0.3s_0.35s_ease-in-out]">Shorten</span>
      </div>

      <div ref={stage} className="relative mt-6 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-x-6 sm:gap-y-14">
        {geo && (
          <svg width={geo.w} height={geo.h} className="pointer-events-none absolute inset-0 overflow-visible text-brand" aria-hidden>
            <path d={geo.d} pathLength="1" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="[stroke-dasharray:1] motion-safe:animate-[ruka-arc_0.9s_0.75s_cubic-bezier(0.65,0,0.35,1)_both]" />
            <path d={geo.head} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="motion-safe:animate-[ruka-rise_0.2s_1.6s_ease-out_both]" />
          </svg>
        )}
        {geo && dots.map((dot) => (
          <span key={dot.id} onAnimationEnd={() => land(dot)}
            className="pointer-events-none absolute top-0 left-0 z-20 size-2.5 rounded-full bg-brand shadow-[0_0_0_4px_color-mix(in_oklab,var(--brand)_22%,transparent)] [offset-rotate:0deg]"
            style={{ offsetPath: `path("${geo.d}")`, animation: `ruka-travel ${TRAVEL}ms cubic-bezier(0.45,0,0.2,1) forwards` }} />
        ))}

        <div className="z-10 flex flex-col items-start gap-2 self-start justify-self-start motion-safe:animate-[ruka-rise_0.35s_0.55s_cubic-bezier(0.2,0.8,0.2,1)_both]">
          <span ref={pill} className="inline-flex items-center gap-2.5 rounded-2xl bg-ink px-4 py-2.5 text-bg shadow-[0_12px_28px_-14px_rgb(0_0_0/0.5)]">
            <span className="size-2 rounded-full bg-brand" />
            <span className="text-[19px] font-bold tracking-[-0.02em] sm:text-[21px]"><span className="font-medium opacity-65">ruka.to/</span>winter</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-ok motion-safe:animate-[ruka-rise_0.3s_0.85s_ease-out_both]"><Check className="size-3.5" aria-hidden />Copied</span>
        </div>

        <div ref={page} className="mt-16 w-[82%] justify-self-end overflow-hidden rounded-2xl bg-[#fbf6ec] text-[#3b2618] shadow-[0_0_0_1px_var(--line-2),0_18px_40px_-22px_rgb(0_0_0/0.35)] max-sm:order-1 sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:mt-24 sm:w-full motion-safe:animate-[ruka-rise_0.4s_1.55s_cubic-bezier(0.2,0.8,0.2,1)_both]">
          <div className="flex items-center gap-1.5 border-b border-[#3b2618]/10 bg-white/60 px-3 py-2 text-[11.5px] text-[#3b2618]/70">
            <Lock className="size-3" aria-hidden /><span className="truncate">cafezawadi.co.ke/winter-menu.pdf</span>
          </div>
          <div className="px-4 pt-3.5 pb-4">
            <p className="text-[10.5px] font-semibold tracking-[0.14em] text-[#a0522d] uppercase">Café Zawadi</p>
            <p className="mt-0.5 font-[family-name:var(--page-font-fraunces)] text-[24px] leading-none italic">Winter menu</p>
            <ul className="mt-3 grid gap-1.5 text-[12.5px]">
              {[["Masala chai", "250"], ["Ginger latte", "380"], ["Mandazi, three", "150"]].map(([k, v]) => (
                <li key={k} className="flex items-baseline gap-2">{k}<span className="flex-1 border-b border-dotted border-[#3b2618]/30" /><b className="font-semibold tabular-nums">{v}</b></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="z-10 rounded-2xl bg-bg p-4 shadow-[0_0_0_1px_var(--line)] max-sm:order-2 sm:col-start-1 sm:row-start-2 sm:-mt-6 motion-safe:animate-[ruka-rise_0.4s_1.8s_cubic-bezier(0.2,0.8,0.2,1)_both]">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[12px] text-muted-foreground">Clicks this week</p>
              <p className="mt-0.5 flex items-baseline gap-2 overflow-hidden">
                <b key={clicks} data-clicks className="text-[28px] leading-none font-extrabold tracking-[-0.03em] tabular-nums motion-safe:animate-[ruka-tick_0.3s_ease-out]">{clicks}</b>
                <span className="text-[12.5px] font-semibold text-ok">+18%</span>
              </p>
            </div>
            <div className="flex h-9 items-end gap-[3px]" aria-hidden>
              {WEEK.map((v, i) => <span key={i} className={cn("w-[7px] rounded-t-[2px]", i === WEEK.length - 1 ? "bg-brand" : "bg-ink/25")} style={{ height: `${v}%` }} />)}
            </div>
          </div>
          <ul className="mt-3 grid gap-1">
            {SOURCES.map((s, i) => (
              <li key={hit?.source === i ? `${s.name}-${hit.n}` : s.name}
                className={cn("grid grid-cols-[76px_minmax(0,1fr)_32px] items-center gap-2 rounded-md px-1.5 py-1 text-[12px]", hit?.source === i && "motion-safe:animate-[ruka-flash_0.9s_ease-out]")}>
                <span className="text-ink-2">{s.name}</span>
                <span className="h-1.5 overflow-hidden rounded-full bg-sunken"><span className="block h-full rounded-full bg-ink/70" style={{ width: `${s.share * 2}%` }} /></span>
                <b className="text-right font-semibold tabular-nums">{s.share}%</b>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
