import type { SVGProps } from "react";

// Ruka's own icons: 24px grid, 1.8 stroke. A tint layer fills in when the parent sets --fo (active nav).
type P = SVGProps<SVGSVGElement>;
const tint = { style: { opacity: "var(--fo, 0)" } } as const;
const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Svg({ children, ...props }: P) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden {...props}>
      {children}
    </svg>
  );
}

export const LinksIcon = (p: P) => (
  <Svg {...p}><path {...tint} d="M10.5 17.5 8 20a3.5 3.5 0 0 1-5-5l3.5-3.5a3.5 3.5 0 0 1 5 0" fill="currentColor" /><path {...line} d="M10.5 13.5a3.5 3.5 0 0 0 5 0l3.5-3.5a3.5 3.5 0 0 0-5-5l-1 1M13.5 10.5a3.5 3.5 0 0 0-5 0L5 14a3.5 3.5 0 0 0 5 5l1-1" /></Svg>
);
export const PageIcon = (p: P) => (
  <Svg {...p}><rect {...tint} x="5" y="3" width="14" height="18" rx="3.5" fill="currentColor" /><rect {...line} x="5" y="3" width="14" height="18" rx="3.5" /><circle {...line} cx="12" cy="8.5" r="2" /><path {...line} d="M8.5 14h7M9.5 17h5" /></Svg>
);
export const QrIcon = (p: P) => (
  <Svg {...p}><g {...tint} fill="currentColor"><rect x="3.5" y="3.5" width="7" height="7" rx="2" /><rect x="13.5" y="3.5" width="7" height="7" rx="2" /><rect x="3.5" y="13.5" width="7" height="7" rx="2" /></g><g {...line}><rect x="3.5" y="3.5" width="7" height="7" rx="2" /><rect x="13.5" y="3.5" width="7" height="7" rx="2" /><rect x="3.5" y="13.5" width="7" height="7" rx="2" /><path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM18 14h2.5M14 18v2.5" /></g></Svg>
);
export const StatsIcon = (p: P) => (
  <Svg {...p}><path {...tint} d="M4 20v-7l5-4 4 3 7-6v14z" fill="currentColor" /><path {...line} d="M4 16l5-4.5 4 3L20 8M4 20h16" /></Svg>
);
export const GlobeIcon = (p: P) => (
  <Svg {...p}><circle {...tint} cx="12" cy="12" r="8.5" fill="currentColor" /><circle {...line} cx="12" cy="12" r="8.5" /><path {...line} strokeWidth={1.6} d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5M12 3.5C9.4 5.9 8.2 8.7 8.2 12s1.2 6.1 3.8 8.5" /></Svg>
);
export const GearIcon = (p: P) => (
  // A cog with teeth (outline from Lucide's "settings", ISC); rays alone read as a sun.
  <Svg {...p}><path {...tint} d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" fill="currentColor" /><path {...line} d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle {...line} cx="12" cy="12" r="3" /></Svg>
);
export const SearchIcon = (p: P) => (<Svg {...p}><circle {...line} cx="11" cy="11" r="6.5" /><path {...line} d="m20 20-4-4" /></Svg>);
export const PlusIcon = (p: P) => (<Svg {...p}><path {...line} strokeWidth={2} d="M12 5v14M5 12h14" /></Svg>);
export const TagIcon = (p: P) => (<Svg {...p}><path {...line} d="M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1l8 8a1.5 1.5 0 0 1 0 2.1l-6 6a1.5 1.5 0 0 1-2.1 0z" /><circle cx="8.3" cy="8.3" r="1.5" fill="currentColor" /></Svg>);
export const SortIcon = (p: P) => (<Svg {...p}><path {...line} d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5" /></Svg>);
export const CopyIcon = (p: P) => (<Svg {...p}><rect {...line} x="8" y="8" width="12" height="12" rx="3" /><path {...line} d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8" /></Svg>);
export const QrSmallIcon = (p: P) => (<Svg {...p}><g {...line}><rect x="4" y="4" width="6" height="6" rx="1.5" /><rect x="14" y="4" width="6" height="6" rx="1.5" /><rect x="4" y="14" width="6" height="6" rx="1.5" /></g><path d="M14 14h2v2h-2zM18 18h2v2h-2z" fill="currentColor" /></Svg>);
export const MoreIcon = (p: P) => (<Svg {...p}><circle cx="6" cy="12" r="1.7" fill="currentColor" /><circle cx="12" cy="12" r="1.7" fill="currentColor" /><circle cx="18" cy="12" r="1.7" fill="currentColor" /></Svg>);
export const ChevronDownIcon = (p: P) => (<Svg {...p}><path {...line} d="m8 10 4 4 4-4" /></Svg>);
export const ChevronRightIcon = (p: P) => (<Svg {...p}><path {...line} d="m10 8 4 4-4 4" /></Svg>);
export const XIcon = (p: P) => (<Svg {...p}><path {...line} d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></Svg>);
export const CheckIcon = (p: P) => (<Svg {...p}><path {...line} strokeWidth={2.2} d="m5 12.5 4.5 4.5L19 7.5" /></Svg>);
export const LockIcon = (p: P) => (<Svg {...p}><rect {...line} x="5" y="10.5" width="14" height="10" rx="3" /><path {...line} d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></Svg>);
export const ClockIcon = (p: P) => (<Svg {...p}><circle {...line} cx="12" cy="12" r="8.5" /><path {...line} d="M12 7.5V12l3 2" /></Svg>);
export const UtmIcon = (p: P) => (<Svg {...p}><path {...line} d="M4 18 9 7l4 7 3-5 4 9" /></Svg>);
export const RedirectIcon = (p: P) => (<Svg {...p}><path {...line} d="M4 12h12M12 7l5 5-5 5M20 5v14" /></Svg>);
export const ShareIcon = (p: P) => (<Svg {...p}><path {...line} d="M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" /></Svg>);
export const DiceIcon = (p: P) => (<Svg {...p}><rect {...line} x="4" y="4" width="16" height="16" rx="4" /><circle cx="9" cy="9" r="1.3" fill="currentColor" /><circle cx="15" cy="15" r="1.3" fill="currentColor" /><circle cx="15" cy="9" r="1.3" fill="currentColor" /><circle cx="9" cy="15" r="1.3" fill="currentColor" /></Svg>);
export const WebIcon = (p: P) => (<Svg {...p}><circle {...line} strokeWidth={1.6} cx="12" cy="12" r="8" /><path {...line} strokeWidth={1.4} d="M4 12h16M12 4c2.2 2.2 3.3 4.9 3.3 8s-1.1 5.8-3.3 8M12 4C9.8 6.2 8.7 8.9 8.7 12s1.1 5.8 3.3 8" /></Svg>);
export const PencilIcon = (p: P) => (<Svg {...p}><path {...line} d="M4 20h4L19 9l-4-4L4 16z" /></Svg>);
export const PauseIcon = (p: P) => (<Svg {...p}><path {...line} strokeWidth={2} d="M9 6v12M15 6v12" /></Svg>);
export const TrashIcon = (p: P) => (<Svg {...p}><path {...line} d="M4.5 7h15M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2M6.5 7l1 12a1.5 1.5 0 0 0 1.5 1.4h6a1.5 1.5 0 0 0 1.5-1.4l1-12" /></Svg>);
