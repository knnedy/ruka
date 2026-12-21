import { requireSession } from "@/server/auth/session";

// Every route in the app group needs a signed-in user; the proxy only checks the cookie.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  return children;
}
