import { cn } from "cn";
import { qrParts } from "@/lib/qr/render";

/** A styled QR code: dark modules on white in every theme, so it always scans. */
export function QrCode({ value, label, className, logo = true }: { value: string; label?: string; className?: string; logo?: boolean }) {
  const qr = qrParts(value, { logo });
  const box = qr.size + qr.margin * 2;
  return (
    <svg viewBox={`0 0 ${box} ${box}`} className={cn("rounded-xl bg-white", className)} role="img" aria-label={label ?? `QR code for ${value}`}>
      <rect width={box} height={box} fill="#fff" />
      <path d={qr.dots} fill="#17171a" />
      {qr.finders.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width={7} height={7} rx={1.8} fill="#17171a" />
          <rect x={x + 1} y={y + 1} width={5} height={5} rx={1.2} fill="#fff" />
          <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.8} fill="#17171a" />
        </g>
      ))}
      {qr.logo && (
        <g transform={`translate(${qr.logo.x + 0.5} ${qr.logo.y + 0.5}) scale(${(qr.logo.size - 1) / 30})`}>
          <rect width={30} height={30} rx={9} fill="#f2542d" />
          <circle cx="8" cy="20" r="2.6" fill="#fff" />
          <path d="M8 20C10 9 20 7 23.5 18" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <path d="M19.6 17.2 23.8 19.2l1.4-4.4" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}
