import { LandingHero } from "@/features/landing/hero";
import { ExploreCulturesSection } from "@/features/landing/explore-cultures";
import { HowItWorksSection } from "@/features/landing/how-it-works";
import { FeaturedJourneySection } from "@/features/landing/featured-journey";
import { ScenarioPreviewSection } from "@/features/landing/scenario-preview";
import { PassportPreviewSection } from "@/features/landing/passport-preview";
import { WhyCultureBridgeSection } from "@/features/landing/why-culturebridge";
import { FinalCtaSection } from "@/features/landing/final-cta";

export default function HomePage() {
  return (
    <>
      {/* 1. Hero */}
      <LandingHero />

      {/* 2. Explore Cultures */}
      <ExploreCulturesSection />

      {/* 3. How CultureBridge Works */}
      <HowItWorksSection />

      {/* 4. Featured Culture Journey */}
      <FeaturedJourneySection />

      {/* 5. Interactive Cultural Scenario Preview */}
      <ScenarioPreviewSection />

      {/* 6. Culture Passport */}
      <PassportPreviewSection />

      {/* 7. Why CultureBridge */}
      <WhyCultureBridgeSection />

      {/* 8. Final CTA */}
      <FinalCtaSection />
    </>
  );
}
