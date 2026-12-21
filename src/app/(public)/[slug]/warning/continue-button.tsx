"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { continueToLink } from "./actions";

export function WarningActions({ slug }: { slug: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="flex gap-2">
      <Button
        size="lg"
        className="flex-1"
        onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
      >
        Go back
      </Button>
      <Button
        size="lg"
        variant="outline"
        className="flex-1"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const result = await continueToLink({ slug });
            if (result.ok) window.location.assign(result.data.redirectTo);
          })
        }
      >
        {pending ? "Opening…" : "Continue anyway"}
      </Button>
    </div>
  );
}
