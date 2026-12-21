import AnalyticsSection from "./components/analytics-section";
import CtaSection from "./components/cta-section";
import FeaturesSection from "./components/features-section";
import Footer from "./components/footer";
import HeroSection from "./components/hero-section";
import HowItWorksSection from "./components/how-it-works-section";
import Header from "./components/header";
import PricingSection from "./components/pricing-section";
import TestimonialsSection from "./components/testimonials-section";
import { getSession } from "@/server/auth/session";

export default async function Home() {
  const session = await getSession();
  return (
    <div className="flex min-h-screen flex-col">
      <Header session={session} />
      <main className="flex-grow">
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <AnalyticsSection />
        <TestimonialsSection />
        <PricingSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}
