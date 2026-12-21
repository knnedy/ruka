import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
