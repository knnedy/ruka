import { redirect } from "next/navigation";

// The old dashboard URL now opens Links.
export default function DashboardPage() {
  redirect("/links");
}
