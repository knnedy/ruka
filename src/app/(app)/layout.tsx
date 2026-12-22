import { AppShell } from "@/components/app/app-shell";
import { requireMember } from "@/server/auth/session";
import { listTags } from "@/server/services/link-list";
import { countWorkspaceLinks } from "@/server/services/link-list";

// Every route in the app group needs a signed-in member; the proxy only checks the cookie.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, workspace, actor } = await requireMember();
  const [tags, linkCount] = await Promise.all([listTags(actor), countWorkspaceLinks(actor)]);
  return <AppShell user={user} workspace={workspace} linkCount={linkCount} tags={tags}>{children}</AppShell>;
}
