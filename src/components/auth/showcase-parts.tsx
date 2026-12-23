// Static illustrations for the auth showcase; sample content, not live data.
export function ShortLinkCard({ slug, initial, color, caption, right }: { slug: string; initial: string; color: string; caption: string; right: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[#2b2b31] bg-[#1d1d21] px-4 py-3.5">
      <span className="grid size-[38px] place-items-center rounded-[9px] text-sm font-bold text-white" style={{ backgroundColor: color }}>{initial}</span>
      <div>
        <span className="text-[17px] font-semibold text-white"><span className="font-normal text-[#8f8f97]">ruka.to/</span>{slug}</span>
        <small className="block text-[13px] text-[#8f8f97]">{caption}</small>
      </div>
      <div className="ml-auto text-right">{right}</div>
    </div>
  );
}

export function DestinationCard({ title, url, thumb, className = "" }: { title: string; url: string; thumb: string; className?: string }) {
  return (
    <div className={`flex items-center gap-3 rounded-2xl bg-[#f3f3f1] px-3.5 py-3 text-[#17171a] ${className}`}>
      <span className="size-[54px] shrink-0 rounded-[10px]" style={{ background: thumb }} />
      <div className="min-w-0"><b className="block font-semibold">{title}</b><small className="block truncate text-[#5c5c63]">{url}</small></div>
    </div>
  );
}

/** The dotted jump between the two cards; `flip` sends it right to left. */
export function JumpArc({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 540 90" preserveAspectRatio="none" className="block h-[90px] w-full text-[#ff6a45]">
      <g transform={flip ? "translate(540 0) scale(-1 1)" : undefined}>
        <circle cx="40" cy="6" r="5" fill="currentColor" />
        <path d="M40 6C40 70 120 40 150 84" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="1 7" strokeLinecap="round" />
        <path d="m140 80 10.5 5.5 1.5-11.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
