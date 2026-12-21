import { AppShell } from "@/components/app/app-shell";
import { requireMember } from "@/server/auth/session";

// Every route in the app group needs a signed-in member; the proxy only checks the cookie.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, workspace } = await requireMember();
  return <AppShell user={user} workspace={workspace}>{children}</AppShell>;
}
