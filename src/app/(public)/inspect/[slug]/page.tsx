import { notFound } from "next/navigation";

// The `+` inspector, served via the /slug+ rewrite. Built with the redirect path (Stage 5).
export default async function InspectPage() {
  notFound();
}
