import { notFound } from "next/navigation";

// Pages are served here via the /@handle rewrite. Rendering arrives with the Pages feature.
export default async function PublicPage() {
  notFound();
}
