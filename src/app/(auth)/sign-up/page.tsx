import type { Metadata } from "next";
import { AuthShell, Showcase } from "@/components/auth/auth-shell";
import { DestinationCard, JumpArc, ShortLinkCard } from "@/components/auth/showcase-parts";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = { title: "Create your account · Ruka" };

export default function SignUpPage() {
  return (
    <AuthShell
      fine="Ruka never stores your visitors' IP addresses."
      showcase={
        <Showcase title="Your first link takes ten seconds." lead="Paste it, pick a name, share it. Change where it goes any time, even after the QR code is printed.">
          <DestinationCard title="Spring kiln collection" url="shop.amina.studio/collections/spring-kiln" thumb="linear-gradient(135deg, #b76e45, #6e3b24)" />
          <JumpArc flip />
          <ShortLinkCard slug="spring" initial="A" color="#15803d" caption="Ready to share" right={<span className="rounded-md bg-[#d43c14] px-3 py-1.5 text-sm font-semibold text-white">Copy</span>} />
        </Showcase>
      }
    >
      <SignUpForm />
    </AuthShell>
  );
}
