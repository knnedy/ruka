import type { Block } from "./document";

// host and icon are optional so callers without them (tests, older previews) still render.
export type BioLinkRef = { href: string; active: boolean; host?: string; icon?: string | null };
export type BioRefs = { links: Record<string, BioLinkRef>; images: Record<string, string> };

/** Blocks a visitor sees right now: not hidden, inside their schedule, Links still working. */
export function visibleBlocks(blocks: Block[], refs: BioRefs, now = Date.now()) {
  return blocks.filter((b) => {
    if (b.hidden) return false;
    if (b.showFrom && Date.parse(b.showFrom) > now) return false;
    if (b.hideAfter && Date.parse(b.hideAfter) <= now) return false;
    if (b.type === "link" && !refs.links[b.linkId]?.active) return false;
    return true;
  });
}

