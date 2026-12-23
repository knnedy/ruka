"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { signUp } from "@/lib/auth-client";
import { PASSWORD_MIN, passwordStrength } from "@/lib/auth/password";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "cn";
import { PasswordInput } from "./password-input";

const schema = z.object({
  name: z.string().trim().min(1, { error: "Enter your name" }).max(80),
  email: z.email({ error: "Enter a valid email address" }),
  password: z.string().min(PASSWORD_MIN, { error: `Use at least ${PASSWORD_MIN} characters` }).max(128),
});

export function SignUpForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", password: "" } });
  const strength = passwordStrength(useWatch({ control: form.control, name: "password" }) ?? "");

  async function onSubmit(values: z.infer<typeof schema>) {
    setError(null);
    const { error } = await signUp.email({ ...values, callbackURL: "/links" });
    if (error) {
      setError(
        error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" || error.code === "USER_ALREADY_EXISTS"
          ? "There's already an account with that email. Sign in instead."
          : error.code === "PASSWORD_TOO_SHORT"
            ? `Use at least ${PASSWORD_MIN} characters.`
            : "Couldn't create your account. Try again in a moment."
      );
      return;
    }
    router.push("/links");
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <div>
          <h1 className="text-[30px] font-bold tracking-[-0.03em]">Create your account</h1>
          <p className="mt-1.5 text-ink-2">Short links, QR codes and a bio page, with private stats.</p>
        </div>
        {error && <p role="alert" className="rounded-[10px] bg-danger/10 px-3 py-2.5 text-sm text-danger">{error}</p>}
        <FormField
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl><Input autoComplete="name" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl><Input type="email" autoComplete="email" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl><PasswordInput autoComplete="new-password" {...field} /></FormControl>
              <div className="flex gap-1" aria-hidden>
                {[1, 2, 3, 4].map((i) => (
                  <i key={i} className={cn("h-1 flex-1 rounded-full bg-line-2", i <= strength.score && (strength.score >= 3 ? "bg-ok" : "bg-warn"))} />
                ))}
              </div>
              <FormDescription className={cn(strength.score >= 3 && "text-ok")}>{strength.hint}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" variant="brand" size="lg" className="mt-1.5 w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
          {form.formState.isSubmitting ? "Creating your account…" : "Create account"}
        </Button>
        <p className="mt-2 text-center text-ink-2">
          Already have an account? <Link href="/sign-in" className="font-semibold text-ink underline-offset-4 hover:underline">Sign in</Link>
        </p>
      </form>
    </Form>
  );
}
