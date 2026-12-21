"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { unlock } from "./actions";

export function UnlockForm({ slug }: { slug: string }) {
  const [error, submit, pending] = useActionState(async (_: string | null, form: FormData) => {
    const result = await unlock({ slug, password: String(form.get("password") ?? "") });
    if (!result.ok) return result.error.message;
    // A full navigation: the Link is served by a route handler, not a page.
    window.location.assign(result.data.redirectTo);
    return null;
  }, null);

  return (
    <form action={submit} className="flex flex-col gap-3">
      <label htmlFor="password" className="text-sm font-medium">
        Password
      </label>
      <Input id="password" name="password" type="password" autoComplete="off" required autoFocus />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Checking…" : "Continue"}
      </Button>
    </form>
  );
}
