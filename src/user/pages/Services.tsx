import StatsRow from "@/components/StatsRow";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle, Star, Users, Clock, ShieldCheck, Phone } from "lucide-react";
import { useEffect } from "react";
import { SERVICE_INDEX, SERVICE_GROUP_LABEL, type ServiceGroup, type ServiceIndexEntry } from "@/data/serviceIndex";

const stats = [
  { value: "500+", label: "Families served",  icon: Users       },
  { value: "99%",  label: "Satisfying care",   icon: Star        },
  { value: "Mon–Fri", label: "Office hours, 9 AM – 5 PM", icon: Clock },
  { value: "10+",  label: "Years of service",  icon: ShieldCheck },
];

/* ── One service in the list (links to the service's own page) ── */
const ServiceItem = ({ s }: { s: ServiceIndexEntry }) => {
  const Icon = s.icon;
  return (
  <li className="border-b border-border">
    <Link
      to={`/services/${s.slug}`}
      className="group h-full flex flex-col py-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
    >
      <Icon className="h-7 w-7 text-primary mb-4" strokeWidth={1.75} aria-hidden="true" />
      <h3 className="font-bold text-foreground text-lg leading-snug mb-1.5 group-hover:text-primary transition-colors">{s.name}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed flex-1">{s.short}</p>
      <span className="inline-flex items-center gap-1.5 text-base font-bold text-primary mt-3">
        Learn more
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  </li>
  );
};

/* ── Design audit: a plain list split by hairlines (2–3 columns) instead of rows of icon cards ── */
const ServiceList = ({ group }: { group: ServiceGroup }) => (
  <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 border-t border-border">
    {SERVICE_INDEX.filter(s => s.group === group).map(s => <ServiceItem key={s.slug} s={s} />)}
  </ul>
);

/* ── Section heading: left-aligned, intro on the right on wide screens. Label hidden (kept as `label` for reference). ── */
const ListHeading = ({ title, intro }: { label: string; title: React.ReactNode; intro: string }) => (
  <div className="grid lg:grid-cols-2 gap-3 lg:gap-14 items-end mb-8 md:mb-10">
    <h2 className="text-3xl md:text-[2.625rem] font-bold text-foreground leading-tight">{title}</h2>
    <p className="text-muted-foreground text-lg leading-relaxed lg:pb-1">{intro}</p>
  </div>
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

        {/* ══════════════════════════════════════
            HERO
        ══════════════════════════════════════ */}
        <section className="pt-32 lg:pt-40 pb-12 md:pb-14">
          <div className="container mx-auto px-6 md:px-10">
            <div className="text-center max-w-3xl mx-auto">
              <div className="el-eyebrow mb-3">Our services</div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-foreground leading-[1.05] tracking-tight mb-6">
                Home care services{" "}<br />
                in Edison &amp; Central&nbsp;NJ
              </h1>
              <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto mb-10 leading-relaxed">
                We are dedicated to providing exceptional home care through a compassionate,
                patient-centered approach — every step of the way.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-14">
                <Link to="/free-consultation" className="el-btn-primary group w-full sm:w-auto">
                  Get Started <ArrowRight className="h-4 w-4 transition-transform" />
                </Link>
                <a href="tel:+17322685112" className="el-btn-soft w-full sm:w-auto">
                  <Phone className="h-4 w-4" /> Call (732) 268-5112
                </a>
              </div>
            </div>
            <StatsRow stats={stats} className="max-w-6xl mx-auto" />
          </div>
        </section>

        {/* ══════════════════════════════════════
            IN-HOME CARE SERVICES
        ══════════════════════════════════════ */}
        <section id="in-home-care" className="py-14 md:py-20 bg-surface">
          <div className="container mx-auto px-6 md:px-10">
            <ListHeading
              label={SERVICE_GROUP_LABEL["in-home"]}
              title="Home care services"
              intro="Everyday support at home, from a few hours a week to around-the-clock care"
            />
            <ServiceList group="in-home" />
          </div>
        </section>

        {/* ══════════════════════════════════════
            SPECIALIZED & CLINICAL SERVICES
        ══════════════════════════════════════ */}
        <section id="specialized-care" className="py-14 md:py-20">
          <div className="container mx-auto px-6 md:px-10">
            <ListHeading
              label="Specialized care"
              title={<>Specialized &amp; clinical services</>}
              intro="Nursing and recovery care at home from licensed RNs and LPNs, following your physician's orders"
            />
            <ServiceList group="clinical" />
          </div>
        </section>

        {/* ══════════════════════════════════════
            TRUST STRIP
        ══════════════════════════════════════ */}
        <section className="pb-6">
          <div className="container mx-auto px-6 md:px-10">
            {/* Open row between hairlines (no heavy dark box). */}
            <div className="border-y border-border py-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Design audit: plain blue icons (no light-blue squares). */}
                {[
                  { icon: ShieldCheck, title: "Building Trust",       desc: "We earn your confidence through consistent, quality care every single day." },
                  { icon: Users,       title: "Community Involvement", desc: "Deeply rooted in New Jersey, serving families across our community."       },
                  { icon: CheckCircle, title: "Security and Privacy",  desc: "Your health information is always handled with the highest standards."      },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title}>
                    <Icon className="h-7 w-7 text-primary mb-4" strokeWidth={1.75} aria-hidden="true" />
                    <h4 className="font-bold text-foreground text-base mb-1">{title}</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════
            CTA BANNER
        ══════════════════════════════════════ */}
        {/* Design audit: a full-width mist-blue band (no rounded box), text left + button right. */}
        <section className="mt-10 md:mt-14 py-12 md:py-16 bg-accent">
          <div className="container mx-auto px-6 md:px-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 md:gap-10">
              <div>
                {/* Label hidden per audit: <div className="el-eyebrow mb-3">Let us help</div> */}
                <h2 className="text-3xl md:text-4xl font-bold text-accent-foreground leading-snug mb-2">
                  Need help choosing a service?
                </h2>
                <p className="text-accent-foreground/75 text-base max-w-xl leading-relaxed">
                  Our care coordinators are ready to help you find the right service for your loved one — at no obligation.
                </p>
              </div>
              <Link to="/free-consultation" className="el-btn-primary group shrink-0 self-start md:self-auto">
                Book a Free Consultation <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </section>

      </main>
      <Footer />
      <ScrollToTop />
      <WhatsAppButton />
      <AccessibilityButton />
    </>
  );
};

export default Services;
