import type { SVGProps } from "react";

// Simple monochrome marks for the social row; platforms without one show a short label.
const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const GLYPHS: Record<string, React.ReactNode> = {
  instagram: (<><rect {...line} x="3.5" y="3.5" width="17" height="17" rx="5" /><circle {...line} cx="12" cy="12" r="3.8" /><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" /></>),
  tiktok: <path {...line} d="M14 3.5v11a3.5 3.5 0 1 1-3.5-3.5M14 3.5c.4 2.6 2.2 4.4 5 4.6" />,
  youtube: (<><rect {...line} x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" /></>),
  x: <path {...line} d="M4.5 4.5 19.5 19.5M19.5 4.5 4.5 19.5" />,
  threads: (<><circle {...line} cx="12" cy="12" r="3.5" /><path {...line} d="M15.5 12v1.5a2.5 2.5 0 0 0 5 0V12a8.5 8.5 0 1 0-3.3 6.7" /></>),
  spotify: (<><circle {...line} cx="12" cy="12" r="8.5" /><path {...line} d="M7.5 9.5c3-1 6.5-.7 9 .8M8 12.6c2.5-.7 5.2-.4 7.2.7M8.6 15.4c1.9-.5 3.8-.3 5.4.5" /></>),
  github: <path {...line} d="M9 19c-4 1.3-4-2-5.5-2.5M14.5 21v-3.2c0-1 .1-1.5-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.4 3.1 5.4 3.4 5.4 3.4a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.8c0 4.6 2.7 5.7 5.5 6-.6.5-.6 1.2-.5 2V21" />,
  linkedin: (<><rect {...line} x="3.5" y="3.5" width="17" height="17" rx="3.5" /><path {...line} d="M8 10.5v6M8 7.5v.01M12 16.5v-6M12 13c0-1.5 1-2.5 2.3-2.5S16.5 11.5 16.5 13v3.5" /></>),
  facebook: <path {...line} d="M14.5 3.5h-1.5a3.5 3.5 0 0 0-3.5 3.5v2.5H7v3.5h2.5v7.5h3.5V13h2.5l.5-3.5h-3V7.5a1 1 0 0 1 1-1h1.5z" />,
  twitch: <path {...line} d="M4.5 3.5h15v10l-4 4h-3.5l-3 3v-3h-4.5zM10.5 8v4M15 8v4" />,
  discord: (<><path {...line} d="M8.5 6.5c-1.5.3-2.8.8-4 1.5-1.7 3-2.2 5.9-1.9 8.8 1.5 1.1 3 1.8 4.4 2.2l1-1.7M15.5 6.5c1.5.3 2.8.8 4 1.5 1.7 3 2.2 5.9 1.9 8.8-1.5 1.1-3 1.8-4.4 2.2l-1-1.7M7.5 16c2.9 1.3 6.1 1.3 9 0" /><circle cx="9.2" cy="12.3" r="1.3" fill="currentColor" /><circle cx="14.8" cy="12.3" r="1.3" fill="currentColor" /></>),
  bluesky: <path {...line} d="M12 11c-1.5-3-5-6.5-7-6.5-1 0-1 1.8-1 2.5 0 1 .5 4.5 1.5 5.2 1.6 1 3.5.7 4.5.5-2.5.7-3.5 2-2 3.6C10 18.5 11 15 12 13c1 2 2 5.5 4 3.3 1.5-1.6.5-2.9-2-3.6 1 .2 2.9.5 4.5-.5 1-.7 1.5-4.2 1.5-5.2 0-.7 0-2.5-1-2.5-2 0-5.5 3.5-7 6.5z" />,
  email: (<><rect {...line} x="3.5" y="5.5" width="17" height="13" rx="3" /><path {...line} d="m4.5 7 7.5 6 7.5-6" /></>),
  website: (<><circle {...line} strokeWidth={1.7} cx="12" cy="12" r="8.5" /><path {...line} strokeWidth={1.5} d="M3.5 12h17M12 3.5c2.3 2.3 3.5 5.2 3.5 8.5s-1.2 6.2-3.5 8.5M12 3.5C9.7 5.8 8.5 8.7 8.5 12s1.2 6.2 3.5 8.5" /></>),
};

export function SocialGlyph({ platform, ...props }: { platform: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden {...props}>
      {GLYPHS[platform] ?? GLYPHS.website}
    </svg>
  );
}

const HOST_PLATFORM: [RegExp, string][] = [
  [/(^|\.)instagram\.com$/, "instagram"], [/(^|\.)tiktok\.com$/, "tiktok"], [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"],
  [/(^|\.)(x\.com|twitter\.com)$/, "x"], [/(^|\.)threads\.(net|com)$/, "threads"], [/(^|\.)spotify\.com$/, "spotify"],
  [/(^|\.)github\.com$/, "github"], [/(^|\.)linkedin\.com$/, "linkedin"], [/(^|\.)facebook\.com$/, "facebook"],
  [/(^|\.)twitch\.tv$/, "twitch"], [/(^|\.)discord\.(gg|com)$/, "discord"], [/(^|\.)bsky\.app$/, "bluesky"],
];

/** The social mark for a Link's site, or the globe when it isn't a known platform. */
export function platformForHost(host: string | undefined) {
  return HOST_PLATFORM.find(([re]) => host && re.test(host))?.[1] ?? "website";
}
