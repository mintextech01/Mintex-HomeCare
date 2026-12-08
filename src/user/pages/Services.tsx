import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle, Star, Users, Clock, ShieldCheck, Phone } from "lucide-react";
import { useAdmin } from "@/contexts/AdminContext";
import { CtaPanel } from "@/components/site/ui";
import { usePageImages } from "@/hooks/usePageImages";
import { useEffect, type ReactNode } from "react";
import { SERVICE_INDEX, SERVICE_GROUP_LABEL, type ServiceGroup, type ServiceIndexEntry } from "@/data/serviceIndex";

/**
 * Services hub, styled in the same language as the homepage (hero / About / Nursing sections):
 * the site fonts (Nunito / Nunito Sans), pill badges, two-tone headings (light navy + bold blue), white cards with
 * the hero's soft shadow, pill buttons with a white arrow circle, brand blues only. Wording unchanged.
 */

const stats = [
  { value: "500+", label: "Families served",  icon: Users       },
  { value: "99%",  label: "Satisfying care",   icon: Star        },
  { value: "Mon–Fri", label: "Office hours, 9 AM – 5 PM", icon: Clock },
  { value: "10+",  label: "Years of service",  icon: ShieldCheck },
];

/* Shared homepage-style pieces */
const CARD = "bg-[#FFFFFF] dark:bg-[#1B1F25] border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]";
const SOFT_SHADOW = ""; // cards: border only, shadow on hover (shadows everywhere looked generated)
const ICON_CIRCLE = "grid place-items-center rounded-full bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)] text-primary shrink-0";

const Badge = ({ children }: { children: ReactNode }) => (
  <div className="inline-flex items-center whitespace-nowrap rounded-full border border-primary/25 bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)]
                  px-4 py-1.5 mb-5 text-xs font-semibold text-primary">
    {children}
  </div>
);

/** Pill button with the white arrow circle, as on the homepage. */
const PillLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link
    to={to}
    className="group inline-flex items-center justify-center gap-3 min-h-12 rounded-full bg-primary pl-5 sm:pl-6 pr-2 py-2
               whitespace-nowrap text-[14px] sm:text-[15px] font-semibold text-white shadow-lg transition-colors hover:bg-[#173F75]
               focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
  >
    {children}
    <span className="grid place-items-center h-9 w-9 rounded-full bg-[#FFFFFF] text-primary">
      <ArrowRight className="h-4 w-4 " />
    </span>
  </Link>
);

/* ── One service: the homepage card (icon left in a mist circle, name + arrow, one line; whole card is the link) ── */
const ServiceItem = ({ s }: { s: ServiceIndexEntry }) => {
  const Icon = s.icon;
  return (
    <li>
      <Link
        to={`/services/${s.slug}`}
        aria-label={`${s.name}: learn more`}
        className="group flex h-full items-center gap-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B1F25] border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]
                   p-4 shadow-[0_16px_40px_-24px_rgba(15,42,79,0.18)]
                   transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_20px_44px_-22px_rgba(15,42,79,0.28)]
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span className={`${ICON_CIRCLE} h-14 w-14`}>
          <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="font-bold text-base text-[#22272E] dark:text-white leading-snug transition-colors group-hover:text-primary">{s.name}</h3>
            <ArrowRight className="h-4 w-4 text-primary shrink-0 transition-transform group-hover:translate-x-0.5" />
          </div>
          <p className="text-[13px] text-[#5B6470] dark:text-[#B4BFCD] leading-relaxed">{s.short}</p>
        </div>
      </Link>
    </li>
  );
};

/**
 * One group of services in the homepage section layout: heading block on one side (sticky on
 * desktop), two columns of compact cards on the other. `flip` puts the cards on the left.
 */
const GroupSection = ({ id, group, label, light, bold, intro, flip = false }: {
  id: string; group: ServiceGroup; label: string; light: ReactNode; bold: ReactNode; intro: string; flip?: boolean;
}) => (
  <section id={id} className="scroll-mt-28 py-12 md:py-16">
    <div className="container mx-auto px-6 md:px-10">
      <div className={`grid gap-10 lg:gap-14 items-start ${flip ? "lg:grid-cols-[2fr_1fr]" : "lg:grid-cols-[1fr_2fr]"}`}>
        <div className={`lg:sticky lg:top-36 ${flip ? "lg:order-2 lg:ml-auto lg:max-w-sm" : ""}`}>
          <Badge>{label}</Badge>
          <h2
            className="font-light text-[#0F2A4F] dark:text-white leading-[1.12] tracking-[-0.01em] mb-4"
            style={{ fontSize: "clamp(2rem, 3.4vw, 3rem)" }}
          >
            {light}<br />
            <span className="font-bold text-primary">{bold}</span>
          </h2>
          <p className="text-[15px] text-[#5B6470] dark:text-[#B4BFCD] leading-relaxed max-w-sm">{intro}</p>
        </div>
        <ul className={`grid sm:grid-cols-2 gap-3 md:gap-4 ${flip ? "lg:order-1" : ""}`}>
          {SERVICE_INDEX.filter(s => s.group === group).map(s => <ServiceItem key={s.slug} s={s} />)}
        </ul>
      </div>
    </div>
  </section>
);

/* ════════════════════════════════════════════
   PAGE
   ════════════════════════════════════════════ */
// Service entities referenced by the OfferCatalog in index.html (same @id values as each
// service page). provider points at the single business entity instead of declaring a second one.
const servicesSchema = {
  "@context": "https://schema.org",
  "@graph": SERVICE_INDEX.map(s => ({
    "@type": "Service",
    "@id": `https://mintexcare.com/services/${s.slug}#service`,
    "name": s.name,
    "description": s.short,
    "provider": { "@id": "https://mintexcare.com/#organization" },
    "areaServed": { "@type": "State", "name": "New Jersey" },
    "url": `https://mintexcare.com/services/${s.slug}`,
  })),
};

const Services = () => {
  const { siteImages } = useAdmin();
  usePageImages("/services", ["servicesPageHero"]);
  const photo = siteImages.servicesPageHero;

  useEffect(() => {
    // Replace (not duplicate) the copy already present in the prerendered HTML.
    document.getElementById("services-schema")?.remove();
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "services-schema";
    script.textContent = JSON.stringify(servicesSchema);
    document.head.appendChild(script);
    return () => { document.getElementById("services-schema")?.remove(); };
  }, []);


  return (
    <>
      <Header />
      <main className="theme-el overflow-x-hidden relative">
        <div>

        {/* ══════════════════════════════════════
            HERO — text + key numbers on the left, one framed real photo on the right
        ══════════════════════════════════════ */}
        <section className="pt-32 md:pt-40 pb-4 md:pb-6
                            bg-[linear-gradient(180deg,#F6F9FD_0%,#FFFFFF_100%)]
                            dark:bg-[linear-gradient(180deg,#14171B_0%,#0E1013_100%)]">
          <div className="container mx-auto px-6 md:px-10">
            <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-14 items-center">
            <div>
              <Badge>Our services</Badge>
              <h1
                className="font-light text-[#0F2A4F] dark:text-white leading-[1.12] tracking-[-0.01em] mb-5"
                style={{ fontSize: "clamp(2.1rem, 3.6vw, 3.25rem)" }}
              >
                Home care services{" "}<br />
                <span className="font-bold text-primary">in Edison &amp; Central&nbsp;NJ</span>
              </h1>
              <p className="text-[#5B6470] dark:text-[#B4BFCD] text-base md:text-[17px] max-w-[520px] mb-8 leading-relaxed">
                We are dedicated to providing exceptional home care through a compassionate,
                patient-centered approach — every step of the way.
              </p>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <PillLink to="/free-consultation">Get Started</PillLink>
                <a
                  href="tel:+17322685112"
                  className="inline-flex items-center gap-3 min-h-12 rounded-full pl-2 pr-6 py-2 text-[15px] font-semibold
                             bg-[#FFFFFF] dark:bg-[#1B1F25] border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)] text-[#0F2A4F] dark:text-white
                             transition-colors hover:border-primary/40"
                >
                  <span className="grid place-items-center h-9 w-9 rounded-full bg-[#0F2A4F] dark:bg-primary text-white">
                    <Phone className="h-4 w-4" />
                  </span>
                  Call (732) 268-5112
                </a>
              </div>

              {/* Key numbers as one slim line under the buttons */}
              <ul className="mt-9 flex flex-wrap gap-x-8 gap-y-4">
                {stats.map(({ value, label }, i) => (
                  <li key={label} className={`flex flex-col ${i > 0 ? "sm:pl-8 sm:border-l border-[#E3E8EF] dark:border-[rgba(255,255,255,0.1)]" : ""}`}>
                    <span className="text-xl md:text-2xl font-bold text-primary leading-none">{value}</span>
                    <span className="text-xs md:text-[13px] text-[#5B6470] dark:text-[#B4BFCD] leading-snug mt-1.5">{label}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: one real photo in a white frame (like the homepage About photo), with a small
                licence tag on its corner. Photo is changed in Admin → Site Images → Services Page. */}
            <div className="relative pb-6 lg:pb-0 lg:pl-6">
              <div className={`rounded-[32px] p-2 ${CARD} shadow-[0_24px_60px_-24px_rgba(15,42,79,0.22)]`}>
                <div className="rounded-[26px] overflow-hidden aspect-[6/5] bg-[#EEF3FA] dark:bg-[#1B1F25]">
                  {photo && (
                    <img src={photo} alt="MintexCare caregiver with a client at home"
                      className="w-full h-full object-cover" loading="eager" decoding="async" />
                  )}
                </div>
              </div>
              <div className={`absolute left-4 bottom-0 lg:left-0 lg:-bottom-5 flex items-center gap-3 rounded-2xl ${CARD} shadow-xl px-4 py-3`}>
                <span className={`${ICON_CIRCLE} h-9 w-9`}>
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span className="text-sm font-semibold text-[#22272E] dark:text-white whitespace-nowrap">
                  Licensed by the State of New Jersey
                </span>
              </div>
            </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════
            IN-HOME CARE SERVICES
        ══════════════════════════════════════ */}
        <GroupSection
          id="in-home-care"
          group="in-home"
          label={SERVICE_GROUP_LABEL["in-home"]}
          light="Home care"
          bold="services"
          intro="Everyday support at home, from a few hours a week to around-the-clock care"
        />

        {/* ══════════════════════════════════════
            SPECIALIZED & CLINICAL SERVICES (cards left, heading right — alternates like the homepage)
        ══════════════════════════════════════ */}
        <GroupSection
          id="specialized-care"
          group="clinical"
          label={SERVICE_GROUP_LABEL.clinical}
          light={<>Specialized &amp; clinical</>}
          bold="services"
          intro="Nursing and recovery care at home from licensed RNs and LPNs, following your physician's orders"
          flip
        />

        {/* ══════════════════════════════════════
            NURSING CARE AT HOME — the same six services as the homepage "Nursing care at home" cards
        ══════════════════════════════════════ */}
        <GroupSection
          id="nursing-care"
          group="nursing"
          label={SERVICE_GROUP_LABEL.nursing}
          light="Nursing care"
          bold="at home"
          intro="Therapy support, IV therapy, wound care and medication management at home, following your physician's orders"
        />

        {/* ══════════════════════════════════════
            TRUST STRIP — three points in one white panel
        ══════════════════════════════════════ */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-6 md:px-10">
            <div className={`grid md:grid-cols-3 rounded-3xl ${CARD}
                             divide-y md:divide-y-0 md:divide-x divide-[#E3E8EF] dark:divide-[rgba(255,255,255,0.08)]`}>
              {[
                { icon: ShieldCheck, title: "Building Trust",       desc: "We earn your confidence through consistent, quality care every single day." },
                { icon: Users,       title: "Community Involvement", desc: "Deeply rooted in New Jersey, serving families across our community."       },
                { icon: CheckCircle, title: "Security and Privacy",  desc: "Your health information is always handled with the highest standards."      },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-4 p-6 md:p-7">
                  <span className={`${ICON_CIRCLE} h-11 w-11`}>
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div>
                    <h4 className="font-bold text-[#22272E] dark:text-white text-base mb-1">{title}</h4>
                    <p className="text-sm text-[#5B6470] dark:text-[#B4BFCD] leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════
            CTA — mist-blue panel like the homepage (shared with the service pages)
        ══════════════════════════════════════ */}
        <section className="pt-4 pb-16 md:pb-24">
          <div className="container mx-auto px-6 md:px-10">
            <CtaPanel
              light="Need help"
              bold="choosing a service?"
              text="Our care coordinators are ready to help you find the right service for your loved one — at no obligation."
              ctaTo="/free-consultation"
              ctaLabel="Book a Free Consultation"
              tel="7322685112"
              phone="(732) 268-5112"
            />
          </div>
        </section>

        </div>
      </main>
      <Footer />
      <ScrollToTop />
      <WhatsAppButton />
      <AccessibilityButton />
    </>
  );
};

export default Services;
