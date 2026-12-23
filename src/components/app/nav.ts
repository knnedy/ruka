import { GearIcon, GlobeIcon, LinksIcon, PageIcon, QrIcon, StatsIcon } from "@/components/ruka/icons";

export const mainNav = [
  { label: "Links", href: "/links", icon: LinksIcon },
  { label: "Link in bio", href: "/bio", icon: PageIcon },
  { label: "QR codes", href: "/qr", icon: QrIcon },
  { label: "Stats", href: "/stats", icon: StatsIcon },
] as const;

export const workspaceNav = [
  { label: "Domains", href: "/domains", icon: GlobeIcon },
  { label: "Settings", href: "/settings", icon: GearIcon },
] as const;

export function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
