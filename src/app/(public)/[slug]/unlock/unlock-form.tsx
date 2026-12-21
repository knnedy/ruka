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
    <form action={submit} className="flex flex-col gap-2.5">
      <label htmlFor="password" className="text-[13.5px] font-semibold">
        Password
      </label>
      <Input id="password" name="password" type="password" autoComplete="off" required autoFocus aria-describedby={error ? "password-error" : undefined} aria-invalid={error ? true : undefined} />
      {error && (
        <p id="password-error" aria-live="polite" className="text-[13px] text-danger">
          {error}
        </p>
      )}
      <Button type="submit" variant="brand" size="lg" className="mt-1" disabled={pending}>
        {pending ? "Checking…" : "Open link"}
      </Button>
    </form>
  );
}
