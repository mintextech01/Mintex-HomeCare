import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { BenefitsSection } from "@/components/benefits/BenefitsSection";
import { JobsSection } from "@/components/jobs/JobsSection";
import { Link } from "react-router-dom";
import { Briefcase, Heart, ArrowRight, MapPin, Phone, FileText, PhoneCall, ClipboardCheck, Check } from "lucide-react";
import { usePageImages } from "@/hooks/usePageImages";
import { useAdmin } from "@/contexts/AdminContext";
import { useMemo } from "react";
import { ApplicationForm } from "@/components/careers/ApplicationForm";
import {
  Badge, TwoTone, SectionHead, PillLink, SoftPill, Crumbs,
  SplitSection, ROW_CARD, HERO_PANEL,
  CARD, ICON_CIRCLE, DIVIDE, LINE, TEXT_INK, TEXT_MUTED, HERO_BG, PHOTO_SHADOW,
} from "@/components/site/ui";

const processSteps = [
  { label: "Submit Your Application", icon: FileText },
  { label: "Initial Phone Screen", icon: PhoneCall },
  { label: "In-Person Interview", icon: ClipboardCheck },
  { label: "Welcome to MintexCare", icon: Heart },
];

const Careers = () => {
  const { jobPositions, siteImages, contactInfo } = useAdmin();
  usePageImages("/careers");
  const activePositions = useMemo(() => jobPositions.filter((p) => p.active), [jobPositions]);

  return (
    <>
      <Header />
      <main className="theme-el overflow-x-hidden">

        {/* ══════════════════════════════════════
            HERO
        ══════════════════════════════════════ */}
        <section className={`pt-32 md:pt-40 pb-6 md:pb-8 ${HERO_BG}`}>
          <div className="container mx-auto px-6 md:px-10">
            {/* Same hero as the About page: text left, wide framed photo filling the right column. */}
            <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 xl:gap-16 items-center">

              {/* Left */}
              <div>
                <Crumbs items={[{ label: "Home", to: "/" }, { label: "Careers" }]} />
                <Badge>Careers</Badge>

                <TwoTone as="h1" size="hero" breakLine light="Home care jobs in" bold="Edison, NJ" className="mb-5" />

                <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed mb-8 max-w-[560px]`}>
                  Some jobs you forget the minute you clock out. This isn't one of them. Join a team that helps
                  New Jersey families every day, with the training, flexibility and support to do it well.
                </p>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <PillLink to="/careers/jobs">View Openings</PillLink>
                  <a href="#apply-section"
                    className={`inline-flex items-center justify-center min-h-12 rounded-full px-6 py-2 text-[15px] font-semibold whitespace-nowrap ${CARD} text-[#0F2A4F] dark:text-white transition-colors hover:border-primary/50`}>
                    Apply Now
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-8">
                  {[
                    { icon: Briefcase, label: `${activePositions.length} open positions` },
                    { icon: MapPin,    label: "New Jersey" },
                  ].map(({ icon: I, label }) => (
                    <div key={label} className={`flex items-center gap-2 text-sm font-semibold ${TEXT_INK} opacity-85`}>
                      <I className="w-4 h-4 text-primary" /><span>{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: image card */}
              <div>
                <div className="relative w-full">
                  <div className={`rounded-[32px] p-2 ${CARD} ${PHOTO_SHADOW}`}>
                    <img
                      src={siteImages.careersPageBanner}
                      alt="MintexCare team"
                      className="w-full h-80 md:h-[420px] lg:h-[520px] object-cover rounded-[26px]"
                    />
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════
            BENEFITS / WHY JOIN US
        ══════════════════════════════════════ */}
        <BenefitsSection />

        {/* ══════════════════════════════════════
            JOB OPENINGS
        ══════════════════════════════════════ */}
        <div id="positions" className="py-4 md:py-8">
          <JobsSection
            title="Join our healthcare team"
            subtitle="Explore rewarding nursing and care positions in New Jersey"
          />
        </div>

        {/* ══════════════════════════════════════
            YOUR LIFE AT MINTEXCARE
        ══════════════════════════════════════ */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-6 md:px-10">
            {/* Like the homepage About section: framed photo left, text in the hero's white rounded
                panel on the right, overlapping the photo on desktop */}
            <div className="grid lg:grid-cols-[6fr_5fr] gap-10 lg:gap-0 items-center">

              {/* Left: image */}
              <div className="order-2 lg:order-1">
                {/* Photo with small corners; the culture quote now sits under the photo with a blue
                    rule instead of floating on a white box over it. */}
                <div className={`rounded-[32px] p-2 ${CARD} ${PHOTO_SHADOW}`}>
                  <img
                    src={siteImages.careersPageBanner}
                    alt="Life at MintexCare"
                    className="w-full h-96 md:h-[444px] object-cover rounded-[26px]"
                  />
                </div>
                <div className="mt-5 pl-4 border-l-2 border-primary">
                  <p className={`text-base font-semibold ${TEXT_INK} leading-snug`}>
                    "A place where caregivers are celebrated, not just employed."
                  </p>
                  <p className={`text-sm ${TEXT_MUTED} mt-1`}>— MintexCare Culture</p>
                </div>
              </div>

              {/* Right: text in the white panel */}
              <div className={`order-1 lg:order-2 relative z-10 lg:-ml-28 xl:-ml-36 ${HERO_PANEL}
                               p-6 sm:p-8 lg:py-10 lg:px-10 xl:py-12 xl:px-14`}>
                {/* Label hidden per audit: <div className="el-eyebrow mb-3">Our culture</div> */}
                <SectionHead badge="Our culture" light="Working at" bold="MintexCare" className="mb-6" />
                <p className={`${TEXT_MUTED} leading-relaxed mb-4`}>
                  At MintexCare we believe in working together and working hard. With our compassionate team
                  of healthcare professionals, we see looking for dynamic and creative individuals who are
                  willing to dedicate themselves to providing innovative care and services for our clients.
                </p>
                <p className={`${TEXT_MUTED} leading-relaxed`}>
                  Besides getting the opportunity to unlock your true potential, at MintexCare you can also
                  network with some of the most talented people in the industry, build meaningful connections,
                  and enjoy many other benefits by working with us.
                </p>

                {/* Hero-style tick list under a hairline */}
                <ul className={`mt-6 pt-5 mb-8 border-t ${LINE} flex flex-col gap-3`}>
                  {["Compassionate team culture", "Professional development support", "Making real impact daily"].map((item) => (
                    <li key={item} className={`flex items-center gap-2.5 text-[15px] font-medium ${TEXT_INK}`}>
                      <Check className="h-4 w-4 text-primary flex-shrink-0" strokeWidth={2.5} aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>

                <a href="#apply-section"
                  className="group inline-flex items-center gap-3 min-h-12 rounded-full bg-primary pl-6 pr-2 py-2 text-[15px] font-semibold text-white shadow-lg transition-colors hover:bg-[#173F75]">
                  Learn More
                  <span className="grid place-items-center h-9 w-9 rounded-full bg-[#FFFFFF] text-primary"><ArrowRight className="h-4 w-4" /></span>
                </a>
              </div>

            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════
            RECRUITMENT PROCESS
        ══════════════════════════════════════ */}
        {/* Homepage layout flipped: numbered homepage cards left, heading right */}
        <SplitSection flip badge="Hiring steps" light="How hiring" bold="works"
          intro={`We review every application within 3–5 business days. No role that fits? Email your resume to ${contactInfo.email}.`}>
          <ol className="grid sm:grid-cols-2 gap-3 md:gap-4">
            {processSteps.map((step, i) => {
              const SIcon = step.icon;
              return (
                <li key={step.label} className={`flex h-full items-center gap-4 rounded-2xl p-4 ${ROW_CARD}`}>
                  <span className="grid place-items-center h-14 w-14 shrink-0 rounded-full bg-primary text-white font-bold text-lg">
                    <span className="sr-only">Step </span>{i + 1}
                  </span>
                  <h3 className={`flex-1 font-bold ${TEXT_INK} text-base leading-snug`}>{step.label}</h3>
                  <SIcon className="w-5 h-5 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
                </li>
              );
            })}
          </ol>
        </SplitSection>

        {/* ══════════════════════════════════════
            APPLY FORM
        ══════════════════════════════════════ */}
        <section id="apply-section" className="py-12 md:py-16 scroll-mt-24">
          <div className="container mx-auto px-6 md:px-10">

            <SectionHead center light="Apply" bold="now" intro="Fill out the form and we'll review your application within 3–5 business days." />

            {/* Panel + form as one joined unit: same height, shared edge, one soft shadow. */}
            <div className={`grid lg:grid-cols-[340px_1fr] items-stretch max-w-5xl mx-auto rounded-3xl overflow-clip ${CARD}`}>

              {/* Left: info panel */}
              {/* Mist-blue panel (charcoal was too heavy beside the white form). Content stays grouped
                  and sticks while the form scrolls, so there is no empty gap in the middle. */}
              <div className="bg-accent p-7 md:p-9">
                <div className="lg:sticky lg:top-28">
                  <span className="grid place-items-center h-12 w-12 rounded-full bg-[#FFFFFF] dark:bg-[#1B1F25] text-primary mb-5"><Briefcase className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" /></span>
                  <h3 className={`text-2xl font-bold ${TEXT_INK} mb-3 leading-snug`}>
                    Ready to Make<br />a Difference?
                  </h3>
                  <p className={`text-sm ${TEXT_MUTED} leading-relaxed mb-8`}>
                    Fill out the form and we'll review your application within 3–5 business days.
                  </p>

                  {/* Steps as a small timeline: blue numbers joined by a line */}
                  <ol className="mb-8">
                    {processSteps.map((step, i) => {
                      const last = i === processSteps.length - 1;
                      return (
                        <li key={step.label} className="flex gap-3.5">
                          <div className="flex flex-col items-center">
                            <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 text-xs font-bold font-sans">
                              {i + 1}
                            </span>
                            {!last && <span aria-hidden="true" className="w-px flex-1 min-h-[14px] bg-primary/30 my-1" />}
                          </div>
                          <span className={`text-sm font-semibold ${TEXT_INK} pt-1 ${last ? "" : "pb-3"}`}>{step.label}</span>
                        </li>
                      );
                    })}
                  </ol>

                  <div className="pt-5 border-t border-primary/15">
                    <p className="text-muted-foreground text-xs font-sans mb-1.5 flex items-center gap-1.5">
                      <Phone className="h-3 w-3" /> Questions? Call us:
                    </p>
                    <a href={`tel:+1${contactInfo.phone.replace(/[^\d]/g, "")}`} className="text-xl font-bold text-primary hover:underline underline-offset-4">
                      {contactInfo.phone}
                    </a>
                  </div>
                </div>
              </div>

              {/* Right: form */}
              <div>
                <div className="p-7 md:p-10">
                  <div className={`mb-7 pb-6 border-b ${LINE}`}>
                    <TwoTone as="h3" size="small" light="Tell Us About" bold="Yourself" />
                  </div>

                  <ApplicationForm idPrefix="careers" />
                </div>
              </div>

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

export default Careers;
