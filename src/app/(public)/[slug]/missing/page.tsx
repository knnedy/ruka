import { notFound } from "next/navigation";

// Unknown Slugs land here so the 404 page renders with a 404 status.
export default function MissingLinkPage() {
  notFound();
}
