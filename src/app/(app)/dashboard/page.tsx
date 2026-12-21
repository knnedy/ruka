import { requireMember } from "@/server/auth/session";

// Placeholder while the dashboard is rebuilt on the new schema (spec #1).
export default async function DashboardPage() {
  const { user, workspace } = await requireMember();

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-2 p-6">
      <h1 className="text-2xl font-semibold">Hi, {user.name}</h1>
      <p className="text-sm text-muted-foreground">Workspace: {workspace.name}</p>
      <p className="text-muted-foreground">
        The Ruka dashboard is being rebuilt. Links and Pages are coming soon.
      </p>
    </main>
  );
}
