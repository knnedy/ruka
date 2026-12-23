import type { Metadata } from "next";
import { AuthShell, Showcase } from "@/components/auth/auth-shell";
import { DestinationCard, JumpArc, ShortLinkCard } from "@/components/auth/showcase-parts";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = { title: "Sign in · Ruka" };

export default function SignInPage() {
  return (
    <AuthShell
      fine="Ruka never stores your visitors' IP addresses."
      showcase={
        <Showcase title="Short links that show where every click came from." lead="Links, QR codes and a bio page in one place. Private by default.">
          <ShortLinkCard slug="menu" initial="C" color="#c2410c" caption="Café Zawadi" right={<><b className="block text-xl">2,918</b><small className="text-[#4cc38a]">+412 this week</small></>} />
          <JumpArc />
          <DestinationCard className="ml-[120px]" title="Winter tasting menu" url="cafezawadi.co.ke/winter-menu.pdf" thumb="radial-gradient(circle at 70% 35%, #f2a33a 0 26%, transparent 27%), #2c1a12" />
        </Showcase>
      }
    >
      <SignInForm />
    </AuthShell>
  );
}
