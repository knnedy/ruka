import { networkInterfaces } from "node:os";

// LAN addresses of this machine, so phones on the same Wi-Fi can use the dev server.
export function lanHosts(): string[] {
  const extra = (process.env.DEV_ORIGINS ?? "").split(",").map((h) => h.trim()).filter(Boolean);
  const own = Object.values(networkInterfaces())
    .flat()
    .filter((i) => i && i.family === "IPv4" && !i.internal && !i.address.startsWith("172.17."))
    .map((i) => i!.address);
  return [...new Set([...own, ...extra])];
}
