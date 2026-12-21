import {
  getActiveFaqs,
  getActiveGalleryItems,
  getActiveServices,
  getActiveTestimonials,
  getPublicSettings,
} from "@/lib/data";
import { SiteHeader } from "@/components/SiteHeader";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import { ServicesSection } from "@/components/ServicesSection";
import { PricingSection } from "@/components/PricingSection";
import { WhyChooseSection } from "@/components/WhyChooseSection";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { ReviewsSection } from "@/components/ReviewsSection";
import { GallerySection } from "@/components/GallerySection";
import { FaqSection } from "@/components/FaqSection";
import { ContactSection } from "@/components/ContactSection";
import { SiteFooter } from "@/components/SiteFooter";
import { FloatingActions } from "@/components/FloatingActions";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, services, gallery, testimonials, faqs] = await Promise.all([
    getPublicSettings(),
    getActiveServices(),
    getActiveGalleryItems(),
    getActiveTestimonials(),
    getActiveFaqs(),
  ]);

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const avgRating =
    testimonials.length > 0
      ? Number(
          (
            testimonials.reduce((acc, t) => acc + t.rating, 0) /
            testimonials.length
          ).toFixed(1)
        )
      : 4.9;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AutoWash",
    name: settings.brandName,
    description: settings.seoDescription,
    url: baseUrl,
    telephone: settings.phone,
    email: settings.email,
    image: `${baseUrl}/images/hero-sedan.jpg`,
    priceRange: settings.currencyCode === "INR" ? "₹₹" : "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: [settings.addressLine1, settings.addressLine2]
        .filter(Boolean)
        .join(", "),
      addressLocality: settings.cityStatePin,
      addressCountry: "IN",
    },
    openingHours: settings.businessHours,
    sameAs: [
      settings.instagramUrl,
      settings.youtubeUrl,
      settings.facebookUrl,
    ].filter(Boolean),
    aggregateRating:
      testimonials.length > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: avgRating,
            reviewCount: testimonials.length,
          }
        : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader
        phone={settings.phone}
        whatsappNumber={settings.whatsappNumber}
      />
      <main>
        <HeroSection
          heroVideoUrl={settings.heroVideoUrl}
          businessHours={settings.businessHours}
        />
        <AboutSection />
        <ServicesSection
          services={services}
          currencySymbol={settings.currencySymbol}
          currencyCode={settings.currencyCode}
        />
        <PricingSection
          services={services}
          currencySymbol={settings.currencySymbol}
          currencyCode={settings.currencyCode}
        />
        <WhyChooseSection />
        <HowItWorksSection />
        <ReviewsSection testimonials={testimonials} />
        <GallerySection items={gallery} />
        <FaqSection faqs={faqs} />
        <ContactSection settings={settings} />
      </main>
      <SiteFooter
        settings={settings}
        services={services.map((s) => ({ slug: s.slug, name: s.name }))}
      />
      <FloatingActions
        phone={settings.phone}
        whatsappNumber={settings.whatsappNumber}
      />
    </>
  );
}
