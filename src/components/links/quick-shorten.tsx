"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Link2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { shortenLink } from "@/app/(app)/links/actions";

/** Paste a long link, get a short one: created, copied and announced in one step. */
export function QuickShorten({ host, size = "default", autoFocus }: { host: string; size?: "default" | "large"; autoFocus?: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(destination: string) {
    setError(null);
    start(async () => {
      const result = await shortenLink({ destination });
      if (!result.ok) {
        setError(result.error.fields?.destination?.[0] ?? result.error.message);
        return;
      }
      const short = `${host}/${result.data.slug}`;
      const copied = await navigator.clipboard?.writeText(`https://${short}`).then(() => true, () => false);
      toast(`${short} is live`, { description: copied ? "Copied. Paste it anywhere." : undefined });
      if (input.current) input.current.value = "";
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(new FormData(e.currentTarget).get("destination")?.toString() ?? "");
      }}
      className="mb-5"
    >
      <div
        className={cn(
          "flex items-center gap-2.5 rounded-xl border bg-surface pr-2 pl-4 transition-[border-color,box-shadow] focus-within:border-ink focus-within:ring-3 focus-within:ring-sunken",
          size === "large" ? "h-16" : "h-[58px]",
          error && "border-danger"
        )}
      >
        <Link2 className="size-[18px] shrink-0 text-muted-foreground" aria-hidden />
        <label htmlFor="quick-destination" className="sr-only">Paste a long link to shorten it</label>
        <input
          ref={input}
          id="quick-destination"
          name="destination"
          type="url"
          inputMode="url"
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder={size === "large" ? "https://" : "Paste a long link to shorten it"}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "quick-error" : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
        <Button type="submit" variant="brand" size={size === "large" ? "lg" : "default"} disabled={pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          Shorten
        </Button>
      </div>
      <p id="quick-error" aria-live="polite" className="mt-1.5 min-h-0 text-[13px] text-danger empty:hidden">{error}</p>
    </form>
  );
}
