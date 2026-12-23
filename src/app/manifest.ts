import type { MetadataRoute } from "next";

// Lets people add Ruka to a home screen; icons come from scripts/make-icons.mts.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ruka",
    short_name: "Ruka",
    description: "Short links, QR codes and a bio page, with stats that don't track people.",
    start_url: "/links",
    display: "standalone",
    background_color: "#f6f6f4",
    theme_color: "#f6f6f4",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
