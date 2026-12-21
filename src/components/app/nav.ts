import { BarChart3, FileText, Globe, Link2, QrCode, Settings } from "lucide-react";

export const appNav = [
  { label: "Links", href: "/links", icon: Link2 },
  { label: "Bio page", href: "/bio", icon: FileText },
  { label: "QR codes", href: "/qr", icon: QrCode },
  { label: "Stats", href: "/stats", icon: BarChart3 },
  { label: "Domains", href: "/domains", icon: Globe },
  { label: "Settings", href: "/settings", icon: Settings },
] as const;

export function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
