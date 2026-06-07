import { MarketingNav } from "@/components/marketing/MarketingNav";
import { Hero } from "@/components/marketing/Hero";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { Features } from "@/components/marketing/Features";
import { DemoPreview } from "@/components/marketing/DemoPreview";
import { CtaSection } from "@/components/marketing/CtaSection";
import { Footer } from "@/components/marketing/Footer";

export default function LandingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "ContextCraft",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web",
    description:
      "AI-powered adaptive learning. Upload any document and master it through Socratic questioning that adapts to how you think.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MarketingNav />
      <main id="main-content" className="relative z-10">
        <Hero />
        <HowItWorks />
        <Features />
        <DemoPreview />
        <CtaSection />
      </main>
      <Footer />
    </>
  );
}
