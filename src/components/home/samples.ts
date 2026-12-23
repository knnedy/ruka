import type { BioRefs } from "@/lib/pages/visibility";
import type { PageDocument } from "@/lib/pages/document";

// Fixed ids, so the server and client render the same markup.
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const base = { hidden: false, featured: false, sensitive: false, showFrom: null, hideAfter: null, size: "auto" as const };
const link = (n: number, label: string, featured = false) => ({ ...base, id: id(n), featured, type: "link" as const, linkId: id(100 + n), label, thumbnailUploadId: null });

function page(name: string, bio: string, themeId: string, blocks: PageDocument["blocks"]): PageDocument {
  return {
    profile: { displayName: name, bio, avatarUploadId: null, coverUploadId: null },
    layout: "list",
    theme: { baseThemeId: themeId, colorScheme: "light", overrides: {} },
    seo: { title: null, description: null, imageUploadId: null, indexable: false },
    showFooter: true,
    blocks,
  };
}

const social = (n: number, items: { platform: "instagram" | "tiktok" | "spotify" | "youtube" | "email"; url: string }[]) => ({ ...base, id: id(n), type: "social" as const, items });

/** Three real link in bio pages in three of the 24 themes, rendered by the same component as /@handle. */
export const SAMPLE_PAGES: { label: string; doc: PageDocument }[] = [
  {
    label: "Dune",
    doc: page("Amina Ceramics", "Small-batch stoneware, thrown in Nairobi.", "dune", [
      link(1, "Shop the spring kiln", true),
      link(2, "Book a wheel class"),
      link(3, "Visit the studio"),
      { ...base, id: id(5), type: "heading" as const, text: "Workshops" },
      link(6, "Saturday glazing, 10am"),
      link(7, "Gift a class"),
      social(4, [{ platform: "instagram", url: "https://instagram.com/aminaceramics" }, { platform: "tiktok", url: "https://tiktok.com/@aminaceramics" }]),
    ]),
  },
  {
    label: "Night",
    doc: page("DJ Kaz", "Amapiano and afro-house. Fridays at The Alchemist.", "night", [
      link(11, "Mix 04 is out", true),
      link(12, "Book me for your event"),
      link(13, "Tickets: NYE rooftop"),
      { ...base, id: id(15), type: "heading" as const, text: "Upcoming" },
      link(16, "27 Dec · The Alchemist"),
      link(17, "31 Dec · Rooftop, Westlands"),
      social(14, [{ platform: "spotify", url: "https://open.spotify.com/artist/djkaz" }, { platform: "youtube", url: "https://youtube.com/@djkaz" }]),
    ]),
  },
  {
    label: "Pop",
    doc: page("Café Zawadi", "Coffee, chapati and good Wi-Fi in Kilimani.", "pop", [
      link(21, "Winter menu", true),
      link(22, "Order on Glovo"),
      link(23, "We're hiring baristas"),
      { ...base, id: id(25), type: "text" as const, text: "Open daily, 7am to 9pm. Argwings Kodhek Road." },
      link(26, "Book a table"),
      social(24, [{ platform: "instagram", url: "https://instagram.com/cafezawadi" }, { platform: "email", url: "mailto:hello@cafezawadi.co.ke" }]),
    ]),
  },
];

export const SAMPLE_REFS: BioRefs = {
  links: Object.fromEntries([1, 2, 3, 6, 7, 11, 12, 13, 16, 17, 21, 22, 23, 26].map((n) => [id(100 + n), { href: "#", active: true }])),
  images: {},
};

export const SAMPLE_LINKS = [
  { slug: "winter", host: "cafezawadi.co.ke", path: "/winter-menu.pdf", tags: ["menu"], clicks: 1284, week: 212, state: null },
  { slug: "rooftop", host: "eventbrite.com", path: "/e/nye-rooftop-party", tags: ["events", "nye"], clicks: 966, week: 341, state: "Ends 1 Jan" },
  { slug: "kiln", host: "shop.aminaceramics.com", path: "/spring", tags: ["shop"], clicks: 402, week: 58, state: null },
  { slug: "mix-04", host: "soundcloud.com", path: "/djkaz/mix-04", tags: [], clicks: 3120, week: 890, state: null },
];
