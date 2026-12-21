import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// Placeholder while the dashboard is rebuilt on the new schema (spec #1).
export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-2 p-6">
      <h1 className="text-2xl font-semibold">Hi, {session.user.name}</h1>
      <p className="text-muted-foreground">
        The Ruka dashboard is being rebuilt. Links and Pages are coming soon.
      </p>
    </main>
  );
}
