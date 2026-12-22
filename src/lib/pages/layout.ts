import type { Block } from "./document";

export type TileSize = "small" | "wide" | "large";

/** Blocks whose grid size the person can choose; the rest always span the row. */
export function canResize(b: Block) {
  return b.type === "link" || b.type === "image";
}

/** The tile a Block takes in the grid layout. "auto" follows the Block type and Featured. */
export function tileSize(b: Block): TileSize {
  if (!canResize(b)) return "wide";
  if (b.size !== "auto") return b.size;
  if (b.type === "link") return b.featured ? "large" : "small";
  return "wide";
}
