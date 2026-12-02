import PhotoFacts from "@/components/PhotoFacts";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import AnimatedSection from "@/components/AnimatedSection";
import { BenefitsSection } from "@/components/benefits/BenefitsSection";
import { JobsSection } from "@/components/jobs/JobsSection";
import { Link } from "react-router-dom";
import { Briefcase, Heart, ArrowRight, MapPin, Phone, FileText, PhoneCall, ClipboardCheck, Check } from "lucide-react";
import { usePageImages } from "@/hooks/usePageImages";
import { useAdmin } from "@/contexts/AdminContext";
import { useMemo } from "react";
import { ApplicationForm } from "@/components/careers/ApplicationForm";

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
        <section className="pt-32 lg:pt-40 pb-12 md:pb-14">
          <div className="container mx-auto px-6 md:px-10">
            {/* Same hero grid as the other inner pages: text left, photo filling the right column. */}
            <div className="grid lg:grid-cols-[1.1fr_1fr] 2xl:grid-cols-[minmax(0,680px)_minmax(0,1fr)] gap-12 xl:gap-16 items-center">

              {/* Left */}
              <AnimatedSection>
                <p className="text-sm text-muted-foreground font-sans mb-6 flex items-center gap-2">
                  <Link to="/" className="transition-colors">Home</Link>
                  <span className="text-foreground/30">/</span>
                  <span className="text-foreground font-semibold">Careers</span>
                </p>

                <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
                  Home care jobs in{" "}<br />
                  Edison, NJ
                </h1>

                <p className="text-muted-foreground font-sans text-base md:text-lg leading-relaxed mb-8 max-w-[560px]">
                  Join the MintexCare team in Edison and help families across Central New Jersey
                  get compassionate care at home.
                </p>

                <div className="flex flex-wrap gap-3">
                  <Link to="/careers/jobs" className="el-btn-primary">
                    View Openings
                  </Link>
                  <a href="#apply-section" className="el-btn-soft">
                    Apply Now
                  </a>
                </div>
              </AnimatedSection>

              {/* Right: image card */}
              <AnimatedSection delay={0.1}>
                <div className="relative w-full">
                  <img
                    src={siteImages.careersPageBanner}
                    alt="MintexCare team"
                    className="w-full h-72 md:h-96 lg:h-[460px] 2xl:h-[520px] object-cover rounded-lg"
                  />

                  <PhotoFacts plain facts={[
                    { icon: Briefcase, title: `${activePositions.length} open positions` },
                    { icon: MapPin, title: "New Jersey" },
                  ]} />
                </div>
              </AnimatedSection>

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
        <section className="py-14 md:py-20 bg-surface">
          <div className="container mx-auto px-6 md:px-10">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

              {/* Left: image */}
              <AnimatedSection>
                {/* Photo with small corners; the culture quote now sits under the photo with a blue
                    rule instead of floating on a white box over it. */}
                <div className="relative rounded-lg overflow-hidden">
                  <img
                    src={siteImages.careersPageBanner}
                    alt="Life at MintexCare"
                    className="w-full h-96 md:h-[460px] object-cover"
                  />
                </div>
                <div className="mt-5 pl-4 border-l-2 border-primary">
                  <p className="text-base font-serif font-semibold text-foreground leading-snug">
                    "A place where caregivers are celebrated, not just employed."
                  </p>
                  <p className="text-sm text-muted-foreground font-sans mt-1">— MintexCare Culture</p>
                </div>
              </AnimatedSection>

              {/* Right: text */}
              <AnimatedSection delay={0.1}>
                {/* Label hidden per audit: <div className="el-eyebrow mb-3">Our culture</div> */}
                <h2 className="text-3xl md:text-[2.625rem] font-serif font-bold text-foreground mb-6 leading-tight">
                  Working at MintexCare
                </h2>
                <p className="text-muted-foreground font-sans leading-relaxed mb-4">
                  At MintexCare we believe in working together and working hard. With our compassionate team
                  of healthcare professionals, we see looking for dynamic and creative individuals who are
                  willing to dedicate themselves to providing innovative care and services for our clients.
                </p>
                <p className="text-muted-foreground font-sans leading-relaxed mb-8">
                  Besides getting the opportunity to unlock your true potential, at MintexCare you can also
                  network with some of the most talented people in the industry, build meaningful connections,
                  and enjoy many other benefits by working with us.
                </p>

                <ul className="border-t border-border mb-8">
                  {["Compassionate team culture", "Professional development support", "Making real impact daily"].map((item) => (
                    <li key={item} className="flex items-center gap-3 py-3 border-b border-border">
                      <Check className="h-4 w-4 text-primary flex-shrink-0" strokeWidth={2.5} aria-hidden="true" />
                      <span className="text-base font-semibold text-foreground font-sans">{item}</span>
                    </li>
                  ))}
                </ul>

                <a href="#apply-section" className="el-btn-primary group">
                  Learn More <ArrowRight className="h-4 w-4 transition-transform" />
                </a>
              </AnimatedSection>

            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════
            RECRUITMENT PROCESS
        ══════════════════════════════════════ */}
        <section className="py-14 md:py-20">
          <div className="container mx-auto px-6 md:px-10">

            {/* Label hidden per audit: <div className="el-eyebrow mb-3">Hiring steps</div> */}
            <h2 className="text-3xl md:text-[2.625rem] font-serif font-bold text-foreground leading-tight mb-10 md:mb-12">
              How hiring works
            </h2>

            {/* Numbers on a line (like the home page), with each step's icon kept beside its number */}
            <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-y-8 sm:gap-x-8">
              {processSteps.map((step, i) => {
                const SIcon = step.icon;
                const last = i === processSteps.length - 1;
                return (
                  <li key={step.label}>
                    <div className="flex items-center gap-4 mb-4">
                      <span className="font-serif font-bold text-primary text-5xl leading-none">
                        <span className="sr-only">Step </span>{i + 1}
                      </span>
                      <SIcon className="w-6 h-6 text-primary/70 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      {!last && <span aria-hidden="true" className="hidden lg:block flex-1 h-0.5 bg-primary/25 rounded-full" />}
                    </div>
                    <h3 className="font-serif font-semibold text-foreground text-lg leading-snug">{step.label}</h3>
                  </li>
                );
              })}
            </ol>

          </div>
        </section>

        {/* ══════════════════════════════════════
            APPLY FORM
        ══════════════════════════════════════ */}
        <section id="apply-section" className="py-14 md:py-20 bg-surface">
          <div className="container mx-auto px-6 md:px-10">

            <div className="text-center mb-12 md:mb-14">
              {/* Label hidden per audit (it repeated the heading): <div className="el-eyebrow mb-3">Apply now</div> */}
              <h2 className="text-3xl md:text-[2.625rem] font-serif font-bold text-foreground mb-3 leading-tight">
                Apply now
              </h2>
              <p className="text-muted-foreground font-sans max-w-md mx-auto">
                Fill out the form and we'll review your application within 3–5 business days.
              </p>
            </div>

            {/* Panel + form as one joined unit: same height, shared edge, one soft shadow. */}
            <div className="grid lg:grid-cols-[340px_1fr] items-stretch max-w-5xl mx-auto rounded-2xl overflow-clip border border-border bg-background shadow-[0_10px_40px_-18px_rgba(34,39,46,0.25)]">

              {/* Left: info panel */}
              {/* Mist-blue panel (charcoal was too heavy beside the white form). Content stays grouped
                  and sticks while the form scrolls, so there is no empty gap in the middle. */}
              <div className="bg-accent text-foreground p-7 md:p-9">
                <div className="lg:sticky lg:top-28">
                  <Briefcase className="w-9 h-9 mb-5 text-primary" strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="text-2xl font-serif font-bold mb-3 leading-snug">
                    Ready to Make<br />a Difference?
                  </h3>
                  <p className="text-sm text-muted-foreground font-sans leading-relaxed mb-8">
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
                          <span className={`text-sm font-semibold text-foreground font-sans pt-1 ${last ? "" : "pb-3"}`}>{step.label}</span>
                        </li>
                      );
                    })}
                  </ol>

                  <div className="pt-5 border-t border-primary/15">
                    <p className="text-muted-foreground text-xs font-sans mb-1.5 flex items-center gap-1.5">
                      <Phone className="h-3 w-3" /> Questions? Call us:
                    </p>
                    <a href={`tel:+1${contactInfo.phone.replace(/[^\d]/g, "")}`} className="text-xl font-serif font-bold text-primary hover:underline underline-offset-4">
                      {contactInfo.phone}
                    </a>
                  </div>
                </div>
              </div>

              {/* Right: form */}
              <div>
                <div className="p-7 md:p-10">
                  <div className="mb-7 pb-6 border-b border-border">
                    {/* Label hidden per audit: <div className="el-eyebrow mb-3">Application form</div> */}
                    <h3 className="text-2xl font-serif font-bold text-foreground">Tell Us About Yourself</h3>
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
