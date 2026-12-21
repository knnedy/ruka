"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "cn";

/** Password input with a Show/Hide toggle; pass FormControl's props through to the input. */
export function PasswordInput({ className, ...props }: React.ComponentProps<typeof Input>) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={shown ? "text" : "password"} className={cn("pr-16", className)} />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-pressed={shown}
        aria-label={shown ? "Hide password" : "Show password"}
        className="absolute inset-y-1 right-1 rounded-sm px-2.5 text-[13px] font-semibold text-muted-foreground hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {shown ? "Hide" : "Show"}
      </button>
    </div>
  );
}
