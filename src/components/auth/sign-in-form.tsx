"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { signIn } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "./password-input";

const schema = z.object({
  email: z.email({ error: "Enter the email you signed up with" }),
  password: z.string().min(1, { error: "Enter your password" }),
});

export function SignInForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });

  async function onSubmit(values: z.infer<typeof schema>) {
    setError(null);
    const { error } = await signIn.email({ ...values, callbackURL: "/links" });
    if (error) {
      setError(error.code === "INVALID_EMAIL_OR_PASSWORD" ? "That email and password don't match. Check both and try again." : "Couldn't sign you in. Try again in a moment.");
      return;
    }
    router.push("/links");
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <div>
          <h1 className="text-[30px] font-bold tracking-[-0.03em]">Welcome back</h1>
          <p className="mt-1.5 text-ink-2">Sign in to your links, QR codes and bio page.</p>
        </div>
        {error && <p role="alert" className="rounded-[10px] bg-danger/10 px-3 py-2.5 text-sm text-danger">{error}</p>}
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
              <FormControl><PasswordInput autoComplete="current-password" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" variant="brand" size="lg" className="mt-1.5 w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
          {form.formState.isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
        <p className="mt-2 text-center text-ink-2">
          New to Ruka? <Link href="/sign-up" className="font-semibold text-ink underline-offset-4 hover:underline">Create an account</Link>
        </p>
      </form>
    </Form>
  );
}
