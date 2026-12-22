"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { cn } from "cn";
import { card } from "./parts";

const THEMES = [
  { key: "light", label: "Light", hint: "Bright and clear" },
  { key: "dark", label: "Dark", hint: "Easy on the eyes at night" },
  { key: "system", label: "Match my device", hint: "Follows your phone or laptop" },
] as const;

// A tiny drawing of the app in fixed colours, so each option shows its own theme whatever is active.
function Mini({ dark, className }: { dark: boolean; className?: string }) {
  const c = dark ? { bg: "#09090A", side: "#313137", panel: "#141416", line: "#242428", ink: "#F2F2F0", bar: "#34343A", brand: "#FF6A45" } : { bg: "#F4F4F2", side: "#DEDED9", panel: "#FFFFFF", line: "#ECECE8", ink: "#141416", bar: "#DADAD4", brand: "#F2542D" };
  return (
    <svg viewBox="0 0 160 105" className={cn("absolute inset-0 size-full", className)} aria-hidden>
      <rect width="160" height="105" fill={c.bg} />
      <rect x="8" y="9" width="22" height="5" rx="2.5" fill={c.brand} />
      {[22, 31, 40].map((y) => <rect key={y} x="8" y={y} width="28" height="4" rx="2" fill={c.side} />)}
      <rect x="45" y="7" width="108" height="91" rx="6" fill={c.panel} stroke={c.line} />
      <rect x="54" y="16" width="40" height="5" rx="2.5" fill={c.ink} />
      <rect x="54" y="26" width="64" height="4" rx="2" fill={c.line} />
      {[[0, 16], [1, 26], [2, 20], [3, 38], [4, 28]].map(([i, h]) => <rect key={i} x={56 + i * 18} y={88 - h} width="13" height={h} rx="2" fill={i === 3 ? c.brand : c.bar} />)}
    </svg>
  );
}

const subscribe = () => () => {};

export function AppearanceCard() {
  const { theme, setTheme } = useTheme();
  // next-themes only knows the choice after hydration.
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const value = ready ? theme ?? "system" : null;
  return (
    <div className={`${card} grid grid-cols-3 gap-3 p-4 max-sm:gap-2 max-sm:p-3`} role="radiogroup" aria-label="Theme">
      {THEMES.map((t) => (
        <button key={t.key} type="button" role="radio" aria-checked={value === t.key} onClick={() => setTheme(t.key)} className="group text-left focus-visible:outline-none">
          <span className={cn("relative block aspect-[16/10.5] overflow-hidden rounded-[11px] shadow-[0_0_0_1px_var(--line-2)] transition-[box-shadow,transform] duration-150 group-hover:-translate-y-px group-focus-visible:ring-2 group-focus-visible:ring-ring motion-reduce:transition-none", value === t.key && "shadow-[0_0_0_2px_var(--ink)]")}>
            {t.key === "system" ? <><Mini dark={false} /><Mini dark className="[clip-path:polygon(58%_0,100%_0,100%_100%,42%_100%)]" /></> : <Mini dark={t.key === "dark"} />}
          </span>
          <span className="mt-2.5 flex items-center gap-2 font-semibold max-sm:gap-1.5 max-sm:text-[12.5px]">
            <i className={cn("size-4 shrink-0 rounded-full shadow-[inset_0_0_0_1.5px_var(--line-2)] max-sm:size-3.5", value === t.key && "shadow-[inset_0_0_0_5px_var(--ink)]")} />{t.label}
          </span>
          <small className="mt-px block pl-6 text-[12px] text-muted-foreground max-sm:hidden">{t.hint}</small>
        </button>
      ))}
    </div>
  );
}
