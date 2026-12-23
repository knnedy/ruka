import type { NextConfig } from "next";
import { lanHosts } from "./src/lib/dev-origins";

const nextConfig: NextConfig = {
  // Dev only: lets a phone on the same network open the dev server (DEV_ORIGINS adds more hosts).
  allowedDevOrigins: process.env.NODE_ENV === "production" ? [] : lanHosts(),
  // Public URLs keep their shape; the app serves them from internal routes (ADR 0008).
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/@:handle([^/]+)", destination: "/p/:handle" },
        { source: "/:slug([^/+]+)\\+", destination: "/inspect/:slug" },
      ],
    };
  },
  images: {
    // Landing page testimonials only; removed with the landing redesign.
    remotePatterns: [{ protocol: "https", hostname: "i.pravatar.cc" }],
  },
};

export default nextConfig;
