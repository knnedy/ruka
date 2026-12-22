"use client";

import { useSyncExternalStore } from "react";
import { SearchIcon } from "@/components/ruka/icons";
import { isMac, openJumpMenu } from "./jump-menu";

/** Opens the jump menu; shows the shortcut for this computer. */
export function SidebarSearch() {
  const mac = useSyncExternalStore(() => () => {}, isMac, () => true);
  return (
    <button type="button" onClick={openJumpMenu} aria-keyshortcuts="Meta+K Control+K /"
      className="my-1.5 mb-2.5 flex h-[34px] items-center gap-2 rounded-[9px] bg-surface px-2.5 text-left text-[13.5px] text-muted-foreground shadow-[0_0_0_1px_var(--line),0_1px_2px_rgb(0_0_0/0.04)] hover:text-ink-2 focus-visible:shadow-[0_0_0_1.5px_var(--ink)] focus-visible:outline-none">
      <SearchIcon width={15} height={15} />
      <span className="flex-1">Search or jump to…</span>
      <kbd className="grid h-5 min-w-5 place-items-center rounded-[5px] px-1 font-sans text-[11px] font-semibold shadow-[inset_0_0_0_1px_var(--line-2)]">{mac ? "⌘K" : "Ctrl K"}</kbd>
    </button>
  );
}

/** The phone header's way in. */
export function MobileSearch() {
  return (
    <button type="button" onClick={openJumpMenu} aria-label="Search or jump to" className="grid size-9 place-items-center rounded-full text-ink-2 hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
      <SearchIcon width={19} height={19} />
    </button>
  );
}
