import { WHATSAPP_URL } from "@/config/contact";
import StatsRow from "@/components/StatsRow";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useState, type ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { useAdmin } from "@/contexts/AdminContext";
import { storyLabel, initials, displayName, byline } from "@/lib/testimonials";
import {
  ArrowRight, Phone, MessageCircle, ShieldCheck, HeartPulse, UserCheck, ClipboardList, Clock, Award,
  FileSearch, Users, BadgeCheck, FlaskConical, Stethoscope, GraduationCap, MessagesSquare, Check, ChevronLeft,
  ChevronRight, Quote, Heart, Star, Brain, ChevronDown,
} from "lucide-react";
import React from "react";

// /about/why-mintexcare and /reviews share this chunk.
//
// Design audit (site-wide pass): no scroll fades; icons kept but plain blue (no light-blue
// squares); decorative cards turned into hairline lists/columns; panels kept only where they
// hold real content (licence card, agency checklist); FAQ as divided rows; CTA as a
// full-width band. Section labels below the page top are hidden (kept in comments).
// Wording unchanged.

// Figures confirmed by MintexCare (also used on the About page and homepage).
const STATS = [
  { icon: Users, value: "500+", label: "Families served" },
  { icon: Award, value: "10+", label: "Years of care" },
  { icon: Star,  value: "99%", label: "Client satisfaction" },
  { icon: Clock, value: "Mon–Fri", label: "Office hours, 9 AM – 5 PM" },
];

/* ════════════════════════════════════════════
   SHARED PIECES
   ════════════════════════════════════════════ */

const Breadcrumb = ({ trail }: { trail: { label: string; to?: string }[] }) => (
  <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-8 flex flex-wrap items-center gap-2">
    {trail.map((c, i) => (
      <React.Fragment key={c.label}>
        {i > 0 && <span className="text-foreground/30">/</span>}
        {c.to
          ? <Link to={c.to} className="transition-colors hover:text-primary">{c.label}</Link>
          : <span className="text-foreground font-semibold" aria-current="page">{c.label}</span>}
      </React.Fragment>
    ))}
  </nav>
);

const Pill = ({ icon: Icon, children }: { icon: typeof ShieldCheck; children: ReactNode }) => (
  <div className="el-eyebrow mb-3">
    <Icon className="w-3.5 h-3.5 text-primary" />
    {children}
  </div>
);

/** Left-aligned section heading with optional intro beside it on wide screens. */
const SectionHeading = ({ title, intro }: { title: ReactNode; intro?: ReactNode }) => (
  <div className={`grid ${intro ? "lg:grid-cols-2" : ""} gap-3 lg:gap-14 items-end mb-8 md:mb-10`}>
    <h2 className="text-3xl md:text-[2.625rem] font-bold text-foreground leading-tight">{title}</h2>
    {intro && <p className="text-muted-foreground text-lg leading-relaxed lg:pb-1">{intro}</p>}
  </div>
);

const StatsStrip = () => (
  <section className="pb-12 md:pb-14">
    <div className="container mx-auto px-6 md:px-10">
      <StatsRow stats={STATS} />
    </div>
  </section>
);

/** Full-width mist-blue band (was a rounded box): text left, buttons right. */
const CtaBlock = ({ tel, phone, title, text }: { tel: string; phone: string; title: string; text: string }) => (
  <section className="py-12 md:py-16 bg-accent">
    <div className="container mx-auto px-6 md:px-10">
      <div className="grid lg:grid-cols-[1fr_auto] gap-8 lg:gap-14 items-center">
        <div className="max-w-2xl">
          <div className="el-eyebrow mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
            Licensed by the state of New Jersey
          </div>
          <h2 className="text-2xl md:text-4xl font-bold text-accent-foreground leading-snug mb-3">{title}</h2>
          <p className="text-accent-foreground/75 text-base leading-relaxed">{text}</p>
        </div>
        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:flex-wrap items-stretch gap-3">
          <Link to="/free-consultation" className="el-btn-primary whitespace-nowrap">
            Free Consultation <ArrowRight className="h-4 w-4" />
          </Link>
          <a href={`tel:+1${tel}`} className="el-btn bg-background text-foreground hover:text-primary whitespace-nowrap">
            <Phone className="h-4 w-4" /> Call {phone}
          </a>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="el-btn bg-background text-foreground hover:text-primary whitespace-nowrap">
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
        </div>
      </div>
    </div>
  </section>
);

/* ════════════════════════════════════════════
   /about/why-mintexcare
   ════════════════════════════════════════════ */

const PILLARS = [
  { icon: ShieldCheck, title: "Licensed by the State of New Jersey", text: "MintexCare is licensed by the State of New Jersey, bonded and insured, so you can trust the people coming into your home." },
  { icon: HeartPulse, title: "Nurse-supervised care", text: "Registered nurses create each care plan, oversee the caregivers who deliver it and update it as needs change." },
  { icon: UserCheck, title: "Thoroughly screened caregivers", text: "Every caregiver goes through a seven-step screening before they ever meet your family." },
  { icon: ClipboardList, title: "Personalized care plans", text: "Care is built around your loved one's needs, routines and preferences, never a one-size-fits-all package." },
  { icon: Brain, title: "Specially trained for memory care", text: "Caregivers supporting clients with Alzheimer's and dementia receive dementia care training." },
  { icon: Clock, title: "Easy to reach", text: "Call us Monday to Friday, 9 AM – 5 PM." },
];

const SCREENING = [
  { icon: MessagesSquare, title: "In-person interview", text: "We get to know each candidate's experience, values and communication." },
  { icon: FileSearch, title: "Criminal background check", text: "Every caregiver is background-checked before placement." },
  { icon: Users, title: "Reference checks", text: "We speak with previous employers about reliability and quality of care." },
  { icon: BadgeCheck, title: "Certification check", text: "We verify certifications and licenses, such as CHHA, CNA, LPN and RN." },
  { icon: FlaskConical, title: "Drug test", text: "Caregivers complete a drug screening." },
  { icon: Stethoscope, title: "TB test", text: "Tuberculosis testing to protect clients' health." },
  { icon: GraduationCap, title: "Orientation", text: "Training on our standards, safety and each client's care plan before care begins." },
];

const CHECKLIST = [
  "Licensed by the State of New Jersey",
  "Bonded and insured",
  "Care plans overseen by registered nurses",
  "Background checks, references and certification checks",
  "Drug and TB testing for caregivers",
  "Dementia-trained caregivers",
  "Free consultation and in-home assessment",
  "Written care plan and clear pricing before care starts",
  "Care available 24 hours a day, 7 days a week",
];

const WHY_FAQS = [
  { q: "Is MintexCare licensed?", a: "Yes. MintexCare is licensed by the State of New Jersey, and we are bonded and insured." },
  { q: "How are your caregivers screened?", a: "Every caregiver completes an in-person interview, a criminal background check, reference checks, a certification check, a drug test, a TB test and orientation before care begins." },
  { q: "Who supervises the caregivers?", a: "Our registered nurses create each care plan, oversee the caregivers who deliver it, and update the plan as your loved one's needs change." },
  { q: "What happens if we're not happy with a caregiver?", a: "Tell us. We'll listen, address the concern and, if needed, match a different caregiver." },
];

const WhyMintexCare = ({ tel, phone }: { tel: string; phone: string }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  return (
    <>
      <section className="pt-32 md:pt-40 pb-12 md:pb-14">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[1.1fr_1fr] 2xl:grid-cols-[minmax(0,680px)_minmax(0,1fr)] gap-12 xl:gap-16 items-center">
            <div>
              <Breadcrumb trail={[{ label: "Home", to: "/" }, { label: "About", to: "/about" }, { label: "Why MintexCare" }]} />
              <Pill icon={ShieldCheck}>Why MintexCare</Pill>
              <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
                Care you can{" "}<br />trust at home
              </h1>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-8 max-w-[580px]">
                Letting someone into your home to care for a person you love takes trust. Here's how MintexCare earns it:
                state licensing, nurse supervision, thorough caregiver screening and care around the clock.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/free-consultation" className="el-btn-primary group">
                  Free Consultation <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <a href={`tel:+1${tel}`} className="el-btn-soft">
                  <Phone className="h-4 w-4" /> Call {phone}
                </a>
              </div>
            </div>

            {/* Licence card — kept (it's the page's main fact); smaller corners, plain ticks */}
            <div className="relative max-w-[480px] 2xl:max-w-none w-full mx-auto lg:mx-0 lg:justify-self-end">
              <div className="rounded-2xl p-8 sm:p-10 bg-foreground text-background text-center">
                <ShieldCheck className="w-14 h-14 mx-auto mb-5 text-background" strokeWidth={1.4} aria-hidden="true" />
                <p className="text-sm text-background/60 font-semibold mb-2">MintexCare is</p>
                <p className="text-2xl font-bold leading-snug mb-7">Licensed by the State<br />of New Jersey</p>
                <ul className="text-left max-w-[280px] mx-auto border-t border-background/15">
                  {["Bonded & insured", "RN-supervised care plans", "7-step caregiver screening", "Office: Mon–Fri, 9–5"].map(t => (
                    <li key={t} className="flex items-center gap-3 py-2.5 border-b border-background/15 text-base text-background/90">
                      <Check className="w-4 h-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <StatsStrip />

      {/* PILLARS — 6 open cells split by hairlines, plain blue icons (were white cards with icon squares) */}
      <section className="py-14 md:py-20 bg-surface">
        <div className="container mx-auto px-6 md:px-10">
          {/* Label hidden per audit: Our standards */}
          <SectionHeading title="Our standards of care" />
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 border-t border-border">
            {PILLARS.map(({ icon: I, title, text }) => (
              <li key={title} className="py-7 border-b border-border">
                <I className="w-7 h-7 text-primary mb-4" strokeWidth={1.75} aria-hidden="true" />
                <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
                <p className="text-muted-foreground leading-relaxed text-sm">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* SCREENING — numbered list with icons (were cards with icon squares + "Step N" pills) */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-6 md:px-10">
          {/* Label hidden per audit: Caregiver screening */}
          <SectionHeading
            title="Our 7-step screening"
            intro="Before any caregiver meets your family, they complete every one of these steps."
          />
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 border-t border-border">
            {SCREENING.map(({ icon: I, title, text }, i) => (
              <li key={title} className="py-6 border-b border-border">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="font-serif font-bold text-primary text-3xl leading-none">
                    <span className="sr-only">Step </span>{i + 1}
                  </span>
                  <I className="w-6 h-6 text-primary/70" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <p className="font-bold text-foreground mb-1">{title}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
              </li>
            ))}
            {/* The outcome — the one highlighted cell */}
            <li className="py-6 border-b border-border">
              <div className="h-full rounded-lg bg-accent p-5 flex flex-col justify-center">
                <Check className="w-7 h-7 text-primary mb-3" strokeWidth={2.5} aria-hidden="true" />
                <p className="font-bold text-lg text-foreground leading-snug">Then matched to your loved one</p>
                <p className="text-sm text-muted-foreground mt-1">Based on needs, skills and personality.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      {/* NURSE OVERSIGHT + CHECKLIST */}
      <section className="py-14 md:py-20 bg-surface">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-2 gap-10 xl:gap-16 items-start">
            <div>
              <div className="el-eyebrow mb-3">
                <HeartPulse className="w-3.5 h-3.5 text-primary" />
                Nurse oversight
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight mb-5">Nurse-supervised care</h2>
              <p className="text-muted-foreground leading-relaxed mb-7">Our RNs don't just sign off on paperwork. They stay involved in your loved one's care from the first visit.</p>
              <ol className="border-t border-border">
                {[
                  { title: "Assess", text: "An in-home assessment of health, safety and daily routines." },
                  { title: "Plan", text: "A written, personalized care plan the caregiver follows." },
                  { title: "Supervise", text: "Regular oversight of caregivers and check-ins with your family." },
                  { title: "Update", text: "Changes to the plan whenever your loved one's needs change." },
                ].map(({ title, text }, i) => (
                  <li key={title} className="flex gap-5 py-4 border-b border-border">
                    <span className="w-7 shrink-0 font-serif font-bold text-primary text-2xl leading-none pt-0.5">{i + 1}</span>
                    <div>
                      <p className="font-bold text-foreground">{title}</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Agency checklist — kept as a panel (real content); white with a hairline, no dark header box */}
            <div className="bg-background rounded-xl border border-border">
              <div className="px-7 pt-7 pb-5 border-b border-border">
                <p className="text-sm text-muted-foreground font-semibold mb-1">Choosing an agency?</p>
                <h3 className="text-xl font-bold text-foreground">What to look for, and what you get with MintexCare</h3>
              </div>
              <ul className="divide-y divide-border px-7">
                {CHECKLIST.map(item => (
                  <li key={item} className="flex items-center justify-between gap-4 py-3.5">
                    <span className="text-foreground text-sm">{item}</span>
                    <Check className="w-4 h-4 text-primary shrink-0" strokeWidth={2.5} aria-label="Yes" />
                  </li>
                ))}
              </ul>
              <div className="px-7 py-4 border-t border-border">
                <Link to="/resources/guides#agency-questions" className="el-link group text-sm">
                  Printable: questions to ask any agency <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ — heading left, divided rows right */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-6 md:px-10">
          {/* Heading left (sticks while you read the questions), numbered divided rows right */}
          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] gap-8 lg:gap-16 items-start">
            <div className="lg:sticky lg:top-32 lg:pt-4">
              {/* Label hidden per audit: FAQ */}
              <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">Trust & safety questions</h2>
              <span aria-hidden="true" className="block h-1 w-14 bg-primary rounded-full mt-5" />
            </div>
            <div className="border-t border-border">
              {WHY_FAQS.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={f.q} className="border-b border-border">
                    <button type="button" onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open} aria-controls={`wfaq-${i}`}
                      className="w-full flex items-center gap-4 md:gap-5 text-left py-5 md:py-6 group">
                      <span aria-hidden="true" className="w-7 shrink-0 text-sm font-bold tabular-nums text-primary/60">{String(i + 1).padStart(2, "0")}</span>
                      <span className={`flex-1 text-[17px] font-semibold leading-snug transition-colors ${open ? "text-primary" : "text-foreground group-hover:text-primary"}`}>{f.q}</span>
                      <ChevronDown className={`h-5 w-5 shrink-0 text-primary transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                    </button>
                    {/* Answer stays in the HTML when closed so search engines can read it. */}
                    <div id={`wfaq-${i}`} className="grid transition-all duration-300 ease-out" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
                      <div className="overflow-hidden">
                        <p className="text-muted-foreground leading-relaxed pb-6 pl-11 md:pl-12 pr-9">{f.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <CtaBlock tel={tel} phone={phone} title="Meet the team that will care for your family" text="Book a free consultation. We'll answer every question about our licensing, nurses and caregivers." />
    </>
  );
};

/* ════════════════════════════════════════════
   /reviews — testimonials, paged (same open-column style as the home page)
   ════════════════════════════════════════════ */

const Reviews = ({ tel, phone }: { tel: string; phone: string }) => {
  const { testimonials } = useAdmin();
  const [start, setStart] = useState(0);
  const [perView, setPerView] = useState(3);

  // Reviews per page follow the screen width.
  useEffect(() => {
    const update = () => setPerView(window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const count = testimonials.length;
  const pages = Math.max(1, Math.ceil(count / perView));
  const page = Math.min(Math.floor(start / perView), pages - 1);
  const visible = testimonials.slice(page * perView, page * perView + perView);
  const go = (p: number) => setStart((((p % pages) + pages) % pages) * perView);

  return (
    <>
      <section className="pt-32 md:pt-40 pb-10 md:pb-12">
        <div className="container mx-auto px-6 md:px-10">
          <div className="max-w-3xl">
            <Breadcrumb trail={[{ label: "Home", to: "/" }, { label: "About", to: "/about" }, { label: "Reviews" }]} />
            <Pill icon={Heart}>Testimonials</Pill>
            <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
              What families{" "}<br />say about us
            </h1>
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-[600px]">
              Real words from the families and clients we've had the privilege of caring for across New Jersey.
            </p>
          </div>
        </div>
      </section>

      <StatsStrip />

      <section className="py-14 md:py-20 bg-surface">
        <div className="container mx-auto px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8 md:mb-10">
            {/* Label hidden per audit: Testimonials */}
            <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">Family reviews</h2>
            {count > 0 && pages > 1 && (
              <div className="flex items-center gap-3 self-start md:self-auto">
                <button type="button" onClick={() => go(page - 1)} aria-label="Previous testimonials"
                  className="h-12 w-12 rounded-full border border-border bg-background flex items-center justify-center text-foreground transition-colors hover:border-primary hover:text-primary">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="text-sm font-semibold text-muted-foreground tabular-nums">{page + 1} / {pages}</span>
                <button type="button" onClick={() => go(page + 1)} aria-label="Next testimonials"
                  className="h-12 w-12 rounded-full border border-border bg-background flex items-center justify-center text-foreground transition-colors hover:border-primary hover:text-primary">
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>

          {count === 0 ? (
            <div className="max-w-2xl border-t border-border pt-8">
              <Quote className="w-8 h-8 text-primary mb-4" strokeWidth={1.75} aria-hidden="true" />
              <p className="text-xl font-bold text-foreground mb-2">Family stories are on their way</p>
              <p className="text-muted-foreground leading-relaxed mb-6">We're gathering testimonials from the families we care for. In the meantime, we're happy to talk about our care, our nurses and our caregivers.</p>
              <a href={`tel:+1${tel}`} className="el-btn-primary">
                <Phone className="h-4 w-4" /> Call {phone}
              </a>
            </div>
          ) : (
            <ul className={`grid border-t border-border ${perView === 3 ? "lg:grid-cols-3" : perView === 2 ? "sm:grid-cols-2" : ""}`}>
              {visible.map((t, i) => (
                <li
                  key={t.id}
                  className={[
                    "flex flex-col py-8 sm:px-8",
                    i === 0 ? "sm:pl-0" : "border-t sm:border-t-0 sm:border-l border-border",
                    i === visible.length - 1 ? "sm:pr-0" : "",
                  ].join(" ")}
                >
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <span aria-hidden="true" className="font-serif font-bold text-primary/90 leading-none text-[4rem] h-8 -mt-1 select-none">&ldquo;</span>
                    <div className="flex flex-col items-end gap-1.5 pt-1">
                      <div className="flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }).map((_, s) => (
                          <Star key={s} className={`h-4 w-4 ${s < t.rating ? "fill-amber-400 text-amber-400" : "fill-border text-border"}`} />
                        ))}
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider text-primary">{storyLabel(t)}</span>
                    </div>
                  </div>
                  <p className="text-foreground text-[1.0625rem] leading-relaxed flex-1 mb-7">"{t.text}"</p>
                  <div className="flex items-center gap-3 pt-5 border-t border-border/70">
                    <span className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 bg-accent text-primary font-bold">
                      {initials(t.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-foreground leading-tight truncate">{displayName(t)}</p>
                      {byline(t) && <p className="text-sm text-muted-foreground">{byline(t)}</p>}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Link to the trust page — a bordered row with a plain icon (was a dark card) */}
          <Link to="/about/why-mintexcare"
            className="group mt-12 flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-border bg-background p-6 md:px-8 hover:border-primary transition-colors">
            <ShieldCheck className="w-8 h-8 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className="flex-1">
              <span className="block font-bold text-foreground group-hover:text-primary transition-colors">Why families trust MintexCare</span>
              <span className="block text-sm text-muted-foreground">State licensing, nurse supervision and our 7-step caregiver screening.</span>
            </span>
            <ArrowRight className="h-5 w-5 text-primary transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>

      <CtaBlock tel={tel} phone={phone} title="Experience the MintexCare difference" text="Talk to a care coordinator today and arrange a free in-home assessment, with no obligation." />
    </>
  );
};

/* ════════════════════════════════════════════
   PAGE
   ════════════════════════════════════════════ */

const WHY_SCHEMA_ID = "why-faq-schema";

const Trust = () => {
  const { pathname } = useLocation();
  const { contactInfo } = useAdmin();
  const tel = contactInfo.phone.replace(/[^\d+]/g, "");
  const phone = contactInfo.phone;

  // FAQPage structured data on /about/why-mintexcare (replaces the prerendered copy).
  useEffect(() => {
    document.getElementById(WHY_SCHEMA_ID)?.remove();
    if (pathname !== "/about/why-mintexcare") return;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = WHY_SCHEMA_ID;
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": "https://mintexcare.com/about/why-mintexcare#faq",
      "mainEntity": WHY_FAQS.map(f => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })),
    });
    document.head.appendChild(script);
    return () => { document.getElementById(WHY_SCHEMA_ID)?.remove(); };
  }, [pathname]);

  return (
    <>
      <Header />
      <main className="theme-el overflow-x-clip">
        {pathname === "/reviews" ? <Reviews tel={tel} phone={phone} /> : <WhyMintexCare tel={tel} phone={phone} />}
      </main>
      <Footer />
      <ScrollToTop />
      <WhatsAppButton />
      <AccessibilityButton />
    </>
  );
};

export default Trust;
