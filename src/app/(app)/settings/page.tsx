import type { Metadata } from "next";
import { Bot, ShieldCheck, UserRound } from "lucide-react";
import { PageHeader } from "@/components/app/app-shell";
import { AppearanceCard } from "@/components/settings/appearance-card";
import { DataCard } from "@/components/settings/data-card";
import { DeleteAccount } from "@/components/settings/delete-account";
import { card, Section } from "@/components/settings/parts";
import { ProfileCard } from "@/components/settings/profile-card";
import { SecurityCard } from "@/components/settings/security-card";
import { SettingsNav } from "@/components/settings/settings-nav";
import { WorkspaceCard } from "@/components/settings/workspace-card";
import { env } from "@/lib/env";
import { getSession, requireMember } from "@/server/auth/session";
import { listDomains } from "@/server/services/domains";
import { countWorkspaceLinks } from "@/server/services/link-list";
import { listPages } from "@/server/services/pages";
import { listDevices, passwordChangedAt } from "@/server/services/sessions";

export const metadata: Metadata = { title: "Settings · Ruka" };

const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: d.getFullYear() === new Date().getFullYear() ? undefined : "numeric", timeZone: "UTC" });

function ago(d: Date, now: Date) {
  const m = Math.round((now.getTime() - d.getTime()) / 60_000);
  if (m < 2) return "just now";
  if (m < 60) return `${m} minutes ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} ${h === 1 ? "hour" : "hours"} ago`;
  const days = Math.round(h / 24);
  return days < 30 ? `${days} ${days === 1 ? "day" : "days"} ago` : day(d);
}

const FACTS = [
  { icon: ShieldCheck, title: "No IP addresses", text: "Clicks keep a rough place and the device, never the address they came from." },
  { icon: UserRound, title: "Your visits don't count", text: "Opening your own links while signed in isn't added to your stats." },
  { icon: Bot, title: "Bots are left out", text: "Link previews, crawlers and scanners are filtered before anything is counted." },
];

// Reads the clock for "last used" times; a request-time page, never prerendered.
const requestTime = () => new Date();

export default async function SettingsPage() {
  const [{ user, actor, workspace }, session] = await Promise.all([requireMember(), getSession()]);
  const now = requestTime();
  const [devices, changed, domains, links, pages] = await Promise.all([
    listDevices(user.id, session?.session.id ?? ""),
    passwordChangedAt(user.id),
    listDomains(actor),
    countWorkspaceLinks(actor),
    listPages(actor),
  ]);
  const connected = domains.custom.filter((d) => d.status === "connected");
  const options = [{ id: null, hostname: domains.shared.hostname }, ...connected.map((d) => ({ id: d.id, hostname: d.hostname }))];
  const bio = pages[0] ? `${env.NEXT_PUBLIC_SHORT_DOMAIN}/@${pages[0].handle}` : null;

  return (
    <>
      <PageHeader title="Settings" recap="You, how you sign in, how Ruka looks, and your workspace. Changes save as you go." />
      <div className="@container px-4 pt-5 pb-10 md:px-6">
        <SettingsNav variant="chips" />
        <div className="grid items-start gap-10 @[64rem]:grid-cols-[184px_minmax(0,680px)]">
          <SettingsNav variant="side" />
          <div>
            <Section id="profile" title="Profile" lead="Shown in the app. Your link in bio has its own name and photo.">
              <ProfileCard name={user.name} email={user.email} image={user.image ?? null} />
            </Section>
            <Section id="security" title="Sign-in and devices" lead="Your password, and everywhere you're signed in right now.">
              <SecurityCard
                changed={changed ? day(changed) : null}
                devices={devices.map((d) => ({ id: d.id, label: d.label, kind: d.kind, current: d.current, lastUsed: ago(d.lastUsedAt, now), signedIn: day(d.signedInAt) }))}
              />
            </Section>
            <Section id="appearance" title="Appearance" lead="Only changes how Ruka looks to you on this device.">
              <AppearanceCard />
            </Section>
            <Section id="workspace" title="Workspace" lead="Your links, link in bio, QR codes and domains all live here.">
              <WorkspaceCard name={workspace.name} canRename={actor.role === "owner"} domains={options} defaultId={connected.find((d) => d.isDefault)?.id ?? null} />
            </Section>
            <Section id="data" title="Import and export" lead="Bring your links from another tool, or take everything with you.">
              <DataCard canImport={actor.role !== "viewer"} />
            </Section>
            <Section id="privacy" title="Privacy" lead="What Ruka counts, and what it never keeps. Nothing to switch on.">
              <div className={`${card} grid sm:grid-cols-3`}>
                {FACTS.map((f) => (
                  <div key={f.title} className="p-4 max-sm:[&+&]:border-t sm:[&+&]:border-l [&+&]:border-line">
                    <span className="mb-2.5 grid size-[30px] place-items-center rounded-[9px] bg-sunken text-ink-2 shadow-[inset_0_0_0_1px_var(--line)]"><f.icon className="size-4" aria-hidden /></span>
                    <b className="block font-semibold">{f.title}</b>
                    <p className="mt-0.5 text-[12.5px] text-muted-foreground">{f.text}</p>
                  </div>
                ))}
              </div>
            </Section>
            <Section id="delete" title="Delete account" lead="This can't be undone.">
              <DeleteAccount links={links} bio={bio} />
            </Section>
          </div>
        </div>
      </div>
    </>
  );
}
