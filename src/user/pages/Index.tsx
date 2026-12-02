import HeroSection from "@/components/home/HeroSection";
import AboutSection from "@/components/home/AboutSection";
import ServicesSection from "@/components/home/ServicesSection";
import NursingSection from "@/components/home/NursingSection";

import HowItWorksSection from "@/components/home/HowItWorksSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import ServiceAreasSection from "@/components/home/ServiceAreasSection";
import CareersSection from "@/components/home/CareersSection";
import GallerySection from "@/components/home/GallerySection";
import ContactSection from "@/components/home/ContactSection";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { usePageImages } from "@/hooks/usePageImages";

// The hero portrait is a fixed file in /public. The old photo band under the hero
// (heroTopLeft / heroBottomLeft / heroBottomRight) was removed, so those images are never fetched.
const HERO_BAND_KEYS = ["heroTopLeft", "heroBottomLeft", "heroBottomRight"] as const;

const Index = () => {
  usePageImages("/", [], HERO_BAND_KEYS);

  return (
    <>
      <Header />
      <main className="theme-el overflow-x-hidden">
        <HeroSection />
        <AboutSection />
        <ServicesSection />
        <NursingSection />

        <HowItWorksSection />
        <TestimonialsSection />
        <ServiceAreasSection />
        <GallerySection />
        <CareersSection />
        <ContactSection />
      </main>
      <Footer />
      <ScrollToTop />
      <WhatsAppButton />
      <AccessibilityButton />
    </>
  );
};

export default Index;
