"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { report } from "./actions";

const REASONS = [
  ["phishing", "Phishing or a scam"],
  ["malware", "Malware or a virus"],
  ["spam", "Spam"],
  ["illegal", "Illegal content"],
  ["other", "Something else"],
] as const;

type State = { message: string; ok: boolean } | null;

export function ReportForm({ slug }: { slug: string }) {
  const [state, submit, pending] = useActionState(async (_: State, form: FormData): Promise<State> => {
    const result = await report({
      slug,
      reason: String(form.get("reason")) as (typeof REASONS)[number][0],
      details: String(form.get("details") ?? "") || undefined,
    });
    return result.ok ? { ok: true, message: "Thanks. We'll review this link." } : { ok: false, message: result.error.message };
  }, null);

  if (state?.ok) return <p role="status" className="rounded-xl bg-ok/10 px-3 py-2.5 text-sm text-ok">{state.message}</p>;
  return (
    <form action={submit} className="mt-3 flex flex-col gap-3 border-t pt-5">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-[15px] font-bold">Something wrong with it?</legend>
        {REASONS.map(([value, label], i) => (
          <label key={value} className="flex items-center gap-2.5 text-sm">
            <input type="radio" name="reason" value={value} defaultChecked={i === 0} className="size-4 accent-ink" />
            {label}
          </label>
        ))}
      </fieldset>
      <label htmlFor="details" className="text-[13.5px] font-semibold">
        Details (optional)
      </label>
      <Textarea id="details" name="details" maxLength={1000} rows={3} />
      {state && (
        <p aria-live="polite" className="text-[13px] text-danger">
          {state.message}
        </p>
      )}
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "Sending…" : "Report this link"}
      </Button>
    </form>
  );
}
