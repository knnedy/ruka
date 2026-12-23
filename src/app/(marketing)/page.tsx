import type { Metadata } from "next";
import { HomeHeader } from "@/components/home/home-header";
import { Hero } from "@/components/home/hero";
import { BioSection, DataSection, FinalCta, HomeFooter, LinksSection, QrSection, StatsSection } from "@/components/home/sections";
import { getSession } from "@/server/auth/session";

export const metadata: Metadata = {
  title: "Ruka · Short links, QR codes and a link in bio",
  description: "Short links, QR codes and a link in bio, with stats that count clicks, not people.",
};

export default async function Home() {
  const signedIn = Boolean(await getSession());
  return (
    <div className="min-h-screen bg-bg text-ink">
      <HomeHeader signedIn={signedIn} />
      <main>
        <Hero signedIn={signedIn} />
        <LinksSection />
        <BioSection />
        <QrSection />
        <StatsSection />
        <DataSection />
        <FinalCta signedIn={signedIn} />
      </main>
      <HomeFooter signedIn={signedIn} />
    </div>
  );
}
