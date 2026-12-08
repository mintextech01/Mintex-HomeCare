import { WHATSAPP_URL } from "@/config/contact";
import PhotoFacts from "@/components/PhotoFacts";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { useAdmin } from "@/contexts/AdminContext";
import { usePageImages } from "@/hooks/usePageImages";
import { PENDING_IMAGE } from "@/config/siteImageConfig";
import { SERVICE_INDEX, SERVICE_GROUP_LABEL, serviceBySlug } from "@/data/serviceIndex";
import { SERVICE_PAGES } from "@/data/servicePages";
import {
  ArrowRight, Phone, MessageCircle, Check, ShieldCheck, Award, Clock,
  ClipboardList, UserCheck, HeartPulse, CalendarCheck, ChevronDown,
} from "lucide-react";
import {
  Badge, TwoTone, SectionHead, PillLink, CallPill, Crumbs, CtaPanel,
  CARD, SOFT_SHADOW, PANEL_SHADOW, CARD_HOVER, ICON_CIRCLE, DIVIDE, TEXT_INK, TEXT_MUTED, HERO_BG,
} from "@/components/site/ui";

// One template for every /services/{slug} page: content from servicePages.ts,
// name / icon / SEO from serviceIndex.ts.
//
// Homepage design language (approved on the Services hub): pill badges, two-tone headings,
// white cards with the soft hero shadow, mist icon circles, pill buttons, gradient CTA panel.
// No grey bands. Wording unchanged.

const STEPS = [
  { icon: Phone,         title: "Free consultation",   text: "Call or message us. We listen, answer questions and explain your options." },
  { icon: ClipboardList, title: "In-home assessment",  text: "A care coordinator visits to understand needs, routines and the home." },
  { icon: UserCheck,     title: "Your care plan",      text: "We build a personalized plan and match a caregiver or nurse to your loved one." },
  { icon: HeartPulse,    title: "Ongoing support",     text: "Nurses supervise care, check in regularly and update the plan as needs change." },
];

const PROMISES = [
  { icon: ShieldCheck, text: "NJ licensed, bonded & insured" },
  { icon: UserCheck,   text: "Background-checked, trained caregivers" },
  { icon: HeartPulse,  text: "Care plans overseen by registered nurses" },
  { icon: Clock,       text: "Office open Mon–Fri, 9 AM – 5 PM" },
];

const SERVICE_SCHEMA_ID = "service-schema";

/** Small blue tick in a mist circle (same as the homepage About list). */
const Tick = () => (
  <Check className="w-4 h-4 text-primary shrink-0 mt-[3px]" strokeWidth={2.5} aria-hidden="true" />
);

const ServiceDetail = () => {
  const { pathname } = useLocation();
  const slug = pathname.split("/")[2] ?? "";
  const svc = serviceBySlug(slug) ?? SERVICE_INDEX[0];
  const page = SERVICE_PAGES[svc.slug];
  const Icon = svc.icon;
  const url = `https://mintexcare.com/services/${svc.slug}`;
  const shortName = svc.name.split(" (")[0];

  const { contactInfo, siteImages } = useAdmin();
  const tel = contactInfo.phone.replace(/[^\d+]/g, "");
  usePageImages(pathname, [page.imageKey]);
  const photo = siteImages[page.imageKey];
  const hasPhoto = !!photo && photo !== PENDING_IMAGE;

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  useEffect(() => { setOpenFaq(0); }, [slug]);

  // Service + FAQPage structured data (replaces the copy already in the prerendered HTML).
  useEffect(() => {
    document.getElementById(SERVICE_SCHEMA_ID)?.remove();
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = SERVICE_SCHEMA_ID;
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Service",
          "@id": `${url}#service`,
          "name": svc.name,
          "description": page.intro,
          "url": url,
          "provider": { "@id": "https://mintexcare.com/#organization" },
          "areaServed": { "@type": "State", "name": "New Jersey" },
        },
        {
          "@type": "FAQPage",
          "@id": `${url}#faq`,
          "mainEntity": page.faqs.map(f => ({
            "@type": "Question",
            "name": f.q,
            "acceptedAnswer": { "@type": "Answer", "text": f.a },
          })),
        },
      ],
    });
    document.head.appendChild(script);
    return () => { document.getElementById(SERVICE_SCHEMA_ID)?.remove(); };
  }, [svc, page, url]);

  const related = page.related.map(serviceBySlug).filter((s): s is NonNullable<typeof s> => !!s);

  return (
    <>
      <Header />
      <main className="theme-el overflow-x-clip">

        {/* ══════════════════════════════════════
            HERO — breadcrumb, badge, two-tone title, pill buttons; picture on the right
        ══════════════════════════════════════ */}
        <section className={`pt-32 md:pt-40 pb-10 md:pb-14 ${HERO_BG}`}>
          <div className="container mx-auto px-6 md:px-10">
            <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10 xl:gap-12 items-center">

              {/* Text */}
              <div>
                <Crumbs items={[{ label: "Home", to: "/" }, { label: "Services", to: "/services" }, { label: svc.name }]} />

                <Badge>{SERVICE_GROUP_LABEL[svc.group]}</Badge>

                <TwoTone as="h1" size="hero" breakLine light={page.heading[0]} bold={page.heading[1]} className="mb-5" />

                <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed mb-8 max-w-[560px]`}>{page.intro}</p>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-8">
                  <PillLink to={`/free-consultation?service=${svc.slug}`}>Free Consultation</PillLink>
                  <CallPill tel={tel}>Call {contactInfo.phone}</CallPill>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  {[
                    { icon: ShieldCheck, label: "NJ State Licensed" },
                    { icon: Award,       label: "Bonded & Insured" },
                    { icon: Clock,       label: "Office: Mon–Fri, 9–5" },
                  ].map(({ icon: I, label }) => (
                    <div key={label} className={`flex items-center gap-2 text-sm font-semibold ${TEXT_INK} opacity-85`}>
                      <I className="w-4 h-4 text-primary" />
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visual: admin photo if uploaded, otherwise a calm icon panel.
                  Same box on all 15 pages: fixed 20:21 shape (the Admin frame size), same width and
                  position, white background, rounded corners. The picture fills the box (a landscape photo
                  is trimmed at the sides), so every page lines up the same. */}
              <div className="relative max-w-[480px] xl:max-w-[520px] w-full mx-auto lg:mx-0 lg:justify-self-center">
                <div className="relative rounded-[28px] overflow-hidden bg-[#FFFFFF] aspect-[20/21]">
                  {hasPhoto ? (
                    <img src={photo} alt={`MintexCare ${svc.name.toLowerCase()} at home`}
                      className="absolute inset-0 w-full h-full object-cover object-center" loading="eager" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#EEF3FA] dark:bg-[#1B1F25]">
                      <div className="absolute inset-12 rounded-full border border-primary/10" />
                      <div className="absolute inset-24 rounded-full border border-primary/10" />
                      <Icon className="relative w-24 h-24 sm:w-28 sm:h-28 text-primary" strokeWidth={1.2} aria-hidden="true" />
                    </div>
                  )}
                </div>

                <PhotoFacts plain facts={[
                  { icon: CalendarCheck, title: "Free assessment", text: "In your home" },
                  { icon: ShieldCheck, title: page.highlights[0].title, text: "Care you can believe in" },
                ]} />
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════
            HIGHLIGHTS — three points in one white panel
        ══════════════════════════════════════ */}
        <section className="pb-12 md:pb-16">
          <div className="container mx-auto px-6 md:px-10">
            <ul className={`grid md:grid-cols-3 rounded-3xl ${CARD} ${PANEL_SHADOW} divide-y md:divide-y-0 md:divide-x ${DIVIDE}`}>
              {page.highlights.map(h => (
                <li key={h.title} className="flex items-start gap-4 p-6 md:p-7">
                  <Tick />
                  <div>
                    <p className={`font-bold ${TEXT_INK} text-base md:text-lg leading-snug`}>{h.title}</p>
                    <p className={`text-sm ${TEXT_MUTED} mt-1.5 leading-relaxed`}>{h.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ══════════════════════════════════════
            WHAT'S INCLUDED — list in a white card, promise card on the right
        ══════════════════════════════════════ */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-6 md:px-10">
            <div className="grid lg:grid-cols-[1fr_360px] gap-10 xl:gap-14 items-start">
              <div>
                <SectionHead
                  light="How we help with"
                  bold={shortName.toLowerCase()}
                  intro="Every plan is personalized. These are the most common ways we help, and we'll tailor the details to your loved one during the free in-home assessment."
                />
                <ul className={`grid sm:grid-cols-2 rounded-3xl ${CARD} ${SOFT_SHADOW} overflow-hidden`}>
                  {page.included.map((item, i) => (
                    <li key={item}
                      className={`flex items-start gap-3 px-5 py-4 border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]
                                  ${i > 0 ? "border-t" : ""} ${i === 1 ? "sm:border-t-0" : ""} ${i % 2 === 1 ? "sm:border-l" : ""}`}>
                      <Tick />
                      <p className={`${TEXT_INK} text-[15px] leading-snug`}>{item}</p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Promise card — the one action panel on this page */}
              <div className="lg:sticky lg:top-32">
                <div className={`rounded-3xl p-6 md:p-7 ${CARD} ${PANEL_SHADOW}`}>
                  <span className={`${ICON_CIRCLE} h-12 w-12 mb-5`}>
                    <Icon className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <h3 className={`text-xl font-bold ${TEXT_INK} mb-4 leading-snug`}>Every MintexCare plan includes</h3>
                  <ul className={`mb-7 divide-y ${DIVIDE}`}>
                    {PROMISES.map(({ icon: I, text }) => (
                      <li key={text} className={`flex items-start gap-3 py-3 text-[15px] ${TEXT_INK}`}>
                        <I className="w-4 h-4 mt-1 shrink-0 text-primary" aria-hidden="true" />
                        {text}
                      </li>
                    ))}
                  </ul>
                  <PillLink to={`/free-consultation?service=${svc.slug}`} className="w-full">Book a Free Consultation</PillLink>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════
            RIGHT FOR YOU + HOW IT WORKS
        ══════════════════════════════════════ */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-6 md:px-10">
            <div className="grid lg:grid-cols-2 gap-12 xl:gap-16">

              {/* Is it right for you */}
              <div>
                <SectionHead
                  light="Signs it may be time"
                  bold="for help"
                  intro={<>{svc.name} may be a good fit if any of these sound familiar. Not sure? Call us and we'll talk it through, with no obligation.</>}
                  className="mb-7"
                />
                <ul className={`rounded-3xl ${CARD} ${SOFT_SHADOW} divide-y ${DIVIDE}`}>
                  {page.rightFor.map(item => (
                    <li key={item} className="flex items-start gap-3 px-5 py-4">
                      <Tick />
                      <span className={`${TEXT_INK} text-[15px] leading-snug`}>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* How it works — numbered blue circles on a line */}
              <div>
                <SectionHead light="How to get" bold="started" className="mb-8" />
                <ol>
                  {STEPS.map(({ title, text }, i) => {
                    const last = i === STEPS.length - 1;
                    return (
                      <li key={title} className={`flex gap-5 ${last ? "" : "pb-7"}`}>
                        <div className="flex flex-col items-center shrink-0">
                          <span className="grid place-items-center h-11 w-11 rounded-full bg-primary text-white font-bold text-base shadow-[0_10px_24px_-12px_rgba(42,102,176,0.6)]">
                            <span className="sr-only">Step </span>{i + 1}
                          </span>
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
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════
            FAQ — heading left, questions as white cards right
        ══════════════════════════════════════ */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-6 md:px-10">
            <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] gap-8 lg:gap-16 items-start">
              <div className="lg:sticky lg:top-32">
                <SectionHead light="Questions about" bold={shortName} className="mb-0" />
              </div>

              <div className="space-y-3">
                {page.faqs.map((f, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={f.q} className={`rounded-2xl ${CARD} ${open ? "border-primary/40" : ""} transition-colors`}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? null : i)}
                        aria-expanded={open}
                        aria-controls={`faq-${i}`}
                        className="w-full flex items-center gap-4 text-left px-5 py-4 md:px-6 md:py-5 group"
                      >
                        <span className={`flex-1 text-base md:text-[17px] font-semibold leading-snug transition-colors ${open ? "text-primary" : `${TEXT_INK} group-hover:text-primary`}`}>{f.q}</span>
                        <span className={`${ICON_CIRCLE} h-8 w-8`}>
                          <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                        </span>
                      </button>
                      {/* Answer stays in the HTML when closed so search engines can read it. */}
                      <div id={`faq-${i}`} className="grid transition-all duration-300 ease-out" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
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

        {/* ══════════════════════════════════════
            RELATED SERVICES — the same white cards as the Services page
        ══════════════════════════════════════ */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-6 md:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <SectionHead light="Often combined" bold="with" className="mb-0" />
              <Link to="/services" className="group inline-flex items-center gap-1.5 text-[15px] font-semibold text-primary self-start md:self-auto">
                View all services <ArrowRight className="h-4 w-4 transition-transform " />
              </Link>
            </div>

            <ul className="grid md:grid-cols-3 gap-4 md:gap-5">
              {related.map(r => {
                const RIcon = r.icon;
                return (
                  <li key={r.slug}>
                    <Link to={`/services/${r.slug}`}
                      className={`group h-full flex flex-col rounded-2xl ${CARD} ${SOFT_SHADOW} ${CARD_HOVER} p-5 md:p-6
                                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}>
                      <span className={`${ICON_CIRCLE} h-11 w-11 mb-4`}>
                        <RIcon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <p className="text-xs font-semibold text-primary mb-1">{SERVICE_GROUP_LABEL[r.group]}</p>
                      <h3 className={`text-base md:text-[17px] font-bold ${TEXT_INK} mb-1.5 group-hover:text-primary transition-colors`}>{r.name}</h3>
                      <p className={`text-sm ${TEXT_MUTED} leading-relaxed flex-1`}>{r.short}</p>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary mt-4">
                        Learn more <ArrowRight className="h-4 w-4 transition-transform " />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ══════════════════════════════════════
            CTA — mist-blue panel like the homepage: one pill button, phone in bold blue, WhatsApp as a small link
        ══════════════════════════════════════ */}
        <section className="pt-4 pb-16 md:pb-24">
          <div className="container mx-auto px-6 md:px-10">
            <CtaPanel
              light="Talk to us about"
              bold={<>{shortName.toLowerCase()} for your loved one</>}
              text="A care coordinator will answer your questions and arrange a free in-home assessment, with no obligation."
              ctaTo={`/free-consultation?service=${svc.slug}`}
              ctaLabel="Free Consultation"
              tel={tel}
              phone={contactInfo.phone}
              note="We're here Mon–Fri, 9 AM – 5 PM"
              extra={<a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">
                <MessageCircle className="h-4 w-4" /> WhatsApp Us</a>}
            />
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

export default ServiceDetail;
