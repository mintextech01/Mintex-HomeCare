import { WHATSAPP_URL } from "@/config/contact";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { useAdmin } from "@/contexts/AdminContext";
import { storyLabel, initials, displayName, byline } from "@/lib/testimonials";
import {
  ArrowRight, MessageCircle, ShieldCheck, HeartPulse, UserCheck, ClipboardList, Clock, Award,
  FileSearch, Users, BadgeCheck, FlaskConical, Stethoscope, GraduationCap, MessagesSquare, Check, ChevronLeft,
  ChevronRight, Quote, Heart, Star, Brain, ChevronDown,
} from "lucide-react";
import {
  Badge, TwoTone, SectionHead, PillLink, CallPill, Crumbs, CtaPanel,
  CARD, CARD_HOVER, ICON_CIRCLE, DIVIDE, LINE, TEXT_INK, TEXT_MUTED, HERO_BG, PHOTO_SHADOW,
} from "@/components/site/ui";

// /about/why-mintexcare and /reviews share this chunk.
//
// Homepage design language (shared kit in components/site/ui): pill badges, two-tone headings,
// white cards, mist icon circles, pill buttons, mist CTA panel. No grey bands, no motion.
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

/** Four key numbers in one white panel with dividers (same as the About page). */
const StatsStrip = () => (
  <section className="pb-12 md:pb-16">
    <div className="container mx-auto px-6 md:px-10">
      <ul className={`grid grid-cols-2 lg:grid-cols-4 rounded-3xl ${CARD} overflow-hidden`}>
        {STATS.map(({ icon: I, value, label }, i) => (
          <li key={label}
            className={[
              "flex items-center gap-4 px-5 py-6 md:px-7 md:py-7",
              i % 2 === 1 ? `border-l ${LINE}` : "",
              i >= 2 ? `border-t lg:border-t-0 ${LINE}` : "",
              i === 2 ? "lg:border-l" : "",
            ].join(" ")}>
            <span className={`${ICON_CIRCLE} h-11 w-11 hidden sm:grid`}>
              <I className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-2xl md:text-[28px] font-bold text-primary leading-none">{value}</span>
              <span className={`block text-sm ${TEXT_MUTED} leading-snug mt-2`}>{label}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

/** Closing call-to-action: the shared mist panel. */
const CtaBlock = ({ tel, phone, light, bold, text }: { tel: string; phone: string; light: string; bold: string; text: string }) => (
  <section className="pt-4 pb-16 md:pb-24">
    <div className="container mx-auto px-6 md:px-10">
      <CtaPanel
        light={light}
        bold={bold}
        text={text}
        ctaTo="/free-consultation"
        ctaLabel="Free Consultation"
        tel={tel}
        phone={phone}
        note="Licensed by the state of New Jersey"
        extra={<a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">
          <MessageCircle className="h-4 w-4" /> WhatsApp</a>}
      />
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

const NURSE_STEPS = [
  { title: "Assess", text: "An in-home assessment of health, safety and daily routines." },
  { title: "Plan", text: "A written, personalized care plan the caregiver follows." },
  { title: "Supervise", text: "Regular oversight of caregivers and check-ins with your family." },
  { title: "Update", text: "Changes to the plan whenever your loved one's needs change." },
];

const WhyMintexCare = ({ tel, phone }: { tel: string; phone: string }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  return (
    <>
      <section className={`pt-32 md:pt-40 pb-10 md:pb-14 ${HERO_BG}`}>
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10 xl:gap-12 items-center">
            <div>
              <Crumbs items={[{ label: "Home", to: "/" }, { label: "About", to: "/about" }, { label: "Why MintexCare" }]} />
              <Badge className="mb-5 gap-1.5"><ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />Why MintexCare</Badge>
              <TwoTone as="h1" size="hero" breakLine light="Care you can" bold="trust at home" className="mb-5" />
              <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed mb-8 max-w-[580px]`}>
                Letting someone into your home to care for a person you love takes trust. Here's how MintexCare earns it:
                state licensing, nurse supervision, thorough caregiver screening and care around the clock.
              </p>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <PillLink to="/free-consultation">Free Consultation</PillLink>
                <CallPill tel={tel}>Call {phone}</CallPill>
              </div>
            </div>

            {/* Licence card — white card with the hero shadow */}
            <div className="max-w-[480px] w-full mx-auto lg:mx-0 lg:justify-self-end">
              <div className={`rounded-3xl p-6 sm:p-8 ${CARD} ${PHOTO_SHADOW}`}>
                <div className="flex items-center gap-4 mb-5">
                  <span className={`${ICON_CIRCLE} h-14 w-14`}>
                    <ShieldCheck className="w-7 h-7" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div>
                    <p className={`text-sm ${TEXT_MUTED} font-semibold mb-0.5`}>MintexCare is</p>
                    <p className={`text-xl sm:text-2xl font-bold ${TEXT_INK} leading-snug`}>Licensed by the State<br />of New Jersey</p>
                  </div>
                </div>
                <ul className={`border-t ${LINE} divide-y ${DIVIDE}`}>
                  {["Bonded & insured", "RN-supervised care plans", "7-step caregiver screening", "Office: Mon–Fri, 9–5"].map(t => (
                    <li key={t} className={`flex items-center gap-3 py-3 text-[15px] ${TEXT_INK}`}>
                      <Check className="w-4 h-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" />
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

      {/* PILLARS — six white cards with mist icon circles */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10">
          <SectionHead light="Our standards" bold="of care" />
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {PILLARS.map(({ icon: I, title, text }) => (
              <li key={title} className={`rounded-2xl ${CARD} ${CARD_HOVER} p-5 md:p-6`}>
                <span className={`${ICON_CIRCLE} h-11 w-11 mb-4`}>
                  <I className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className={`text-base md:text-[17px] font-bold ${TEXT_INK} mb-1.5`}>{title}</h3>
                <p className={`text-sm ${TEXT_MUTED} leading-relaxed`}>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* SCREENING — numbered white cards */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10">
          <SectionHead
            badge="Caregiver screening"
            light="Our 7-step"
            bold="screening"
            intro="Before any caregiver meets your family, they complete every one of these steps."
          />
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
            {SCREENING.map(({ icon: I, title, text }, i) => (
              <li key={title} className={`rounded-2xl ${CARD} ${CARD_HOVER} p-5 md:p-6`}>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="grid place-items-center h-11 w-11 rounded-full bg-primary text-white font-bold text-base">
                    <span className="sr-only">Step </span>{i + 1}
                  </span>
                  <I className="w-5 h-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <p className={`font-bold ${TEXT_INK} mb-1`}>{title}</p>
                <p className={`text-sm ${TEXT_MUTED} leading-relaxed`}>{text}</p>
              </li>
            ))}
            {/* The outcome — highlighted with a blue border */}
            <li className={`rounded-2xl ${CARD} border-primary/40 dark:border-primary/40 p-5 md:p-6 flex flex-col justify-center`}>
              <span className={`${ICON_CIRCLE} h-11 w-11 mb-4`}>
                <Check className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
              </span>
              <p className={`font-bold text-lg ${TEXT_INK} leading-snug`}>Then matched to your loved one</p>
              <p className={`text-sm ${TEXT_MUTED} mt-1`}>Based on needs, skills and personality.</p>
            </li>
          </ol>
        </div>
      </section>

      {/* NURSE OVERSIGHT + CHECKLIST */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-2 gap-10 xl:gap-16 items-start">
            <div>
              <SectionHead
                badge={<span className="inline-flex items-center gap-1.5"><HeartPulse className="w-3.5 h-3.5" aria-hidden="true" />Nurse oversight</span>}
                light="Nurse-supervised"
                bold="care"
                intro="Our RNs don't just sign off on paperwork. They stay involved in your loved one's care from the first visit."
                className="mb-8"
              />
              <ol>
                {NURSE_STEPS.map(({ title, text }, i) => {
                  const last = i === NURSE_STEPS.length - 1;
                  return (
                    <li key={title} className={`flex gap-5 ${last ? "" : "pb-6"}`}>
                      <div className="flex flex-col items-center shrink-0">
                        <span className="grid place-items-center h-11 w-11 rounded-full bg-primary text-white font-bold text-base">{i + 1}</span>
                        {!last && <span aria-hidden="true" className="flex-1 w-px mt-2 bg-primary/25" />}
                      </div>
                      <div className="pt-2">
                        <p className={`font-bold ${TEXT_INK} text-lg mb-1`}>{title}</p>
                        <p className={`text-sm ${TEXT_MUTED} leading-relaxed`}>{text}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Agency checklist — white card */}
            <div className={`rounded-3xl ${CARD} overflow-hidden`}>
              <div className={`px-6 md:px-7 pt-6 md:pt-7 pb-5 border-b ${LINE}`}>
                <p className={`text-sm ${TEXT_MUTED} font-semibold mb-1`}>Choosing an agency?</p>
                <h3 className={`text-xl font-bold ${TEXT_INK} leading-snug`}>What to look for, and what you get with MintexCare</h3>
              </div>
              <ul className={`divide-y ${DIVIDE} px-6 md:px-7`}>
                {CHECKLIST.map(item => (
                  <li key={item} className="flex items-center justify-between gap-4 py-3.5">
                    <span className={`${TEXT_INK} text-sm`}>{item}</span>
                    <span className={`${ICON_CIRCLE} h-6 w-6`}>
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-label="Yes" />
                    </span>
                  </li>
                ))}
              </ul>
              <div className={`px-6 md:px-7 py-4 border-t ${LINE}`}>
                <Link to="/resources/guides#agency-questions" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline">
                  Printable: questions to ask any agency <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ — heading left, questions as white cards right */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] gap-8 lg:gap-16 items-start">
            <div className="lg:sticky lg:top-32">
              <SectionHead badge="FAQ" light="Trust & safety" bold="questions" className="mb-0" />
            </div>
            <div className="space-y-3">
              {WHY_FAQS.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={f.q} className={`rounded-2xl ${CARD} ${open ? "border-primary/40" : ""} transition-colors`}>
                    <button type="button" onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open} aria-controls={`wfaq-${i}`}
                      className="w-full flex items-center gap-4 text-left px-5 py-4 md:px-6 md:py-5 group">
                      <span className={`flex-1 text-base md:text-[17px] font-semibold leading-snug transition-colors ${open ? "text-primary" : `${TEXT_INK} group-hover:text-primary`}`}>{f.q}</span>
                      <span className={`${ICON_CIRCLE} h-8 w-8`}>
                        <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                      </span>
                    </button>
                    {/* Answer stays in the HTML when closed so search engines can read it. */}
                    <div id={`wfaq-${i}`} className="grid transition-all duration-300 ease-out" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
                      <div className="overflow-hidden">
                        <p className={`${TEXT_MUTED} leading-relaxed px-5 md:px-6 pb-5 pr-14`}>{f.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <CtaBlock tel={tel} phone={phone} light="Meet the team that will" bold="care for your family" text="Book a free consultation. We'll answer every question about our licensing, nurses and caregivers." />
    </>
  );
};

/* ════════════════════════════════════════════
   /reviews — testimonials, paged
   ════════════════════════════════════════════ */

const PAGER_BTN = `grid place-items-center h-12 w-12 rounded-full ${CARD} ${TEXT_INK} transition-colors hover:border-primary/50 hover:text-primary`;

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
      <section className={`pt-32 md:pt-40 pb-10 md:pb-14 ${HERO_BG}`}>
        <div className="container mx-auto px-6 md:px-10">
          <div className="max-w-3xl">
            <Crumbs items={[{ label: "Home", to: "/" }, { label: "About", to: "/about" }, { label: "Reviews" }]} />
            <Badge className="mb-5 gap-1.5"><Heart className="w-3.5 h-3.5" aria-hidden="true" />Testimonials</Badge>
            <TwoTone as="h1" size="hero" breakLine light="What families" bold="say about us" className="mb-5" />
            <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed max-w-[600px]`}>
              Real words from the families and clients we've had the privilege of caring for across New Jersey.
            </p>
          </div>
        </div>
      </section>

      <StatsStrip />

      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8 md:mb-10">
            <SectionHead light="Family" bold="reviews" className="mb-0" />
            {count > 0 && pages > 1 && (
              <div className="flex items-center gap-3 self-start md:self-auto">
                <button type="button" onClick={() => go(page - 1)} aria-label="Previous testimonials" className={PAGER_BTN}>
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className={`text-sm font-semibold ${TEXT_MUTED} tabular-nums`}>{page + 1} / {pages}</span>
                <button type="button" onClick={() => go(page + 1)} aria-label="Next testimonials" className={PAGER_BTN}>
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>

          {count === 0 ? (
            <div className={`max-w-2xl rounded-2xl ${CARD} p-6 md:p-8`}>
              <span className={`${ICON_CIRCLE} h-11 w-11 mb-4`}>
                <Quote className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <p className={`text-xl font-bold ${TEXT_INK} mb-2`}>Family stories are on their way</p>
              <p className={`${TEXT_MUTED} leading-relaxed mb-6`}>We're gathering testimonials from the families we care for. In the meantime, we're happy to talk about our care, our nurses and our caregivers.</p>
              <CallPill tel={tel}>Call {phone}</CallPill>
            </div>
          ) : (
            <ul className={`grid gap-4 md:gap-5 ${perView === 3 ? "lg:grid-cols-3" : perView === 2 ? "sm:grid-cols-2" : ""}`}>
              {visible.map(t => (
                <li key={t.id} className={`flex flex-col rounded-2xl ${CARD} p-6 md:p-7`}>
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <span className={`${ICON_CIRCLE} h-11 w-11`}>
                      <Quote className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div className="flex flex-col items-end gap-1.5 pt-1">
                      <div className="flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }).map((_, s) => (
                          <Star key={s} className={`h-4 w-4 ${s < t.rating ? "fill-amber-400 text-amber-400" : "fill-border text-border"}`} />
                        ))}
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider text-primary">{storyLabel(t)}</span>
                    </div>
                  </div>
                  <p className={`${TEXT_INK} text-[1.0625rem] leading-relaxed flex-1 mb-6`}>"{t.text}"</p>
                  <div className={`flex items-center gap-3 pt-5 border-t ${LINE}`}>
                    <span className={`${ICON_CIRCLE} w-11 h-11 font-bold`}>
                      {initials(t.name)}
                    </span>
                    <div className="min-w-0">
                      <p className={`font-bold ${TEXT_INK} leading-tight truncate`}>{displayName(t)}</p>
                      {byline(t) && <p className={`text-sm ${TEXT_MUTED}`}>{byline(t)}</p>}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Link to the trust page — white card row */}
          <Link to="/about/why-mintexcare"
            className={`group mt-10 flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl ${CARD} ${CARD_HOVER} p-5 md:p-6`}>
            <span className={`${ICON_CIRCLE} h-11 w-11`}>
              <ShieldCheck className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="flex-1">
              <span className={`block font-bold ${TEXT_INK} group-hover:text-primary transition-colors`}>Why families trust MintexCare</span>
              <span className={`block text-sm ${TEXT_MUTED}`}>State licensing, nurse supervision and our 7-step caregiver screening.</span>
            </span>
            <ArrowRight className="h-5 w-5 text-primary" />
          </Link>
        </div>
      </section>

      <CtaBlock tel={tel} phone={phone} light="Experience the" bold="MintexCare difference" text="Talk to a care coordinator today and arrange a free in-home assessment, with no obligation." />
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
