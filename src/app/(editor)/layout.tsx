import { requireMember } from "@/server/auth/session";

// Full-screen tools (the Page editor) without the app sidebar; still members only.
export default async function EditorLayout({ children }: { children: React.ReactNode }) {
  await requireMember();
  return children;
}
