import type { ReactNode } from "react";
import {
  getActiveFaqs,
  getActiveGalleryItems,
  getActiveServices,
  getActiveTestimonials,
  getPublicSettings,
} from "@/lib/data";
import { getWebsiteSections } from "@/lib/cms";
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
  const [settings, services, gallery, testimonials, faqs, sections] = await Promise.all([
    getPublicSettings(),
    getActiveServices(),
    getActiveGalleryItems(),
    getActiveTestimonials(),
    getActiveFaqs(),
    getWebsiteSections(),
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
    image: `${baseUrl}${settings.heroImageUrl || "/images/hero-sedan.jpg"}`,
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

  const sectionMap: Record<string, ReactNode> = {
    hero: (
      <HeroSection
        key="hero"
        heroVideoUrl={settings.heroVideoUrl}
        heroImageUrl={settings.heroImageUrl}
        heroEyebrow={settings.heroEyebrow}
        heroTitleLine1={settings.heroTitleLine1}
        heroTitleLine2={settings.heroTitleLine2}
        heroSubtitle={settings.heroSubtitle}
        heroDescription={settings.heroDescription}
        heroPrimaryCtaLabel={settings.heroPrimaryCtaLabel}
        heroPrimaryCtaHref={settings.heroPrimaryCtaHref}
        heroSecondaryCtaLabel={settings.heroSecondaryCtaLabel}
        heroSecondaryCtaHref={settings.heroSecondaryCtaHref}
        businessHours={settings.businessHours}
      />
    ),
    about: (
      <AboutSection
        key="about"
        eyebrow={settings.aboutEyebrow}
        title={settings.aboutTitle}
        description={settings.aboutDescription}
        imageUrl={settings.aboutImageUrl}
        highlights={settings.aboutHighlights}
        stats={settings.aboutStats}
      />
    ),
    services: (
      <ServicesSection
        key="services"
        services={services}
        currencySymbol={settings.currencySymbol}
        currencyCode={settings.currencyCode}
      />
    ),
    pricing: (
      <PricingSection
        key="pricing"
        services={services}
        currencySymbol={settings.currencySymbol}
        currencyCode={settings.currencyCode}
      />
    ),
    why_choose: (
      <WhyChooseSection
        key="why_choose"
        eyebrow={settings.whyChooseEyebrow}
        title={settings.whyChooseTitle}
        description={settings.whyChooseDescription}
        items={settings.whyChooseItems}
      />
    ),
    how_it_works: <HowItWorksSection key="how_it_works" />,
    reviews: <ReviewsSection key="reviews" testimonials={testimonials} />,
    gallery: <GallerySection key="gallery" items={gallery} />,
    faq: <FaqSection key="faq" faqs={faqs} />,
    contact: <ContactSection key="contact" settings={settings} />,
  };

  const orderedSections = sections
    .filter((s) => s.isEnabled && sectionMap[s.key])
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((s) => sectionMap[s.key]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader
        phone={settings.phone}
        whatsappNumber={settings.whatsappNumber}
        navLinks={settings.navLinks}
      />
      <main>{orderedSections}</main>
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
