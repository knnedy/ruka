"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { continueToLink } from "./actions";

export function ContinueButton({ slug }: { slug: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="outline"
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
  );
}
