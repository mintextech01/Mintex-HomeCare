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
  CheckCircle2,
} from "lucide-react";

// One template for every /services/{slug} page: content from servicePages.ts,
// name / icon / SEO from serviceIndex.ts.
//
// Design audit (site-wide pass): no scroll fades; icons kept but shown plain (no light-blue
// squares); boxes replaced by hairline lists where they were only decoration; steps shown as
// numbers on a line (like the home page); FAQ as divided rows; CTA as a full-width band.
// Wording unchanged. Section labels below the hero are hidden (kept in comments).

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

const ServiceDetail = () => {
  const { pathname } = useLocation();
  const slug = pathname.split("/")[2] ?? "";
  const svc = serviceBySlug(slug) ?? SERVICE_INDEX[0];
  const page = SERVICE_PAGES[svc.slug];
  const parentSvc = svc.parent ? serviceBySlug(svc.parent) : undefined;
  const Icon = svc.icon;
  const url = `https://mintexcare.com/services/${svc.slug}`;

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
            HERO
        ══════════════════════════════════════ */}
        <section className="pt-32 md:pt-40 pb-12 md:pb-14">
          <div className="container mx-auto px-6 md:px-10">
            <div className="grid lg:grid-cols-[1.1fr_1fr] 2xl:grid-cols-[minmax(0,680px)_minmax(0,1fr)] gap-12 xl:gap-16 items-center">

              {/* Text */}
              <div>
                <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-8 flex flex-wrap items-center gap-2">
                  <Link to="/" className="transition-colors hover:text-primary">Home</Link>
                  <span className="text-foreground/30">/</span>
                  <Link to="/services" className="transition-colors hover:text-primary">Services</Link>
                  <span className="text-foreground/30">/</span>
                  {parentSvc && (
                    <>
                      <Link to={`/services/${parentSvc.slug}`} className="transition-colors hover:text-primary">{parentSvc.name}</Link>
                      <span className="text-foreground/30">/</span>
                    </>
                  )}
                  <span className="text-foreground font-semibold" aria-current="page">{svc.name}</span>
                </nav>

                <div className="el-eyebrow mb-3">
                  <Icon className="w-3.5 h-3.5 text-primary" />
                  {SERVICE_GROUP_LABEL[svc.group]}
                </div>

                <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
                  {page.heading[0]}{" "}<br />
                  {page.heading[1]}
                </h1>

                <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-8 max-w-[560px]">{page.intro}</p>

                <div className="flex flex-wrap gap-3 mb-9">
                  <Link to={`/free-consultation?service=${svc.slug}`} className="el-btn-primary group">
                    Free Consultation <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <a href={`tel:+1${tel}`} className="el-btn-soft">
                    <Phone className="h-4 w-4" /> Call {contactInfo.phone}
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  {[
                    { icon: ShieldCheck, label: "NJ State Licensed" },
                    { icon: Award,       label: "Bonded & Insured" },
                    { icon: Clock,       label: "Office: Mon–Fri, 9–5" },
                  ].map(({ icon: I, label }) => (
                    <div key={label} className="flex items-center gap-2 text-sm font-semibold text-foreground/80">
                      <I className="w-4 h-4 text-primary" />
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visual: admin photo if uploaded, otherwise a calm icon panel */}
              <div className="relative max-w-[520px] 2xl:max-w-none w-full mx-auto lg:mx-0 lg:justify-self-end">
                <div className="relative rounded-lg overflow-hidden aspect-[4/4.2] 2xl:aspect-auto 2xl:h-[560px]">
                  {hasPhoto ? (
                    <img src={photo} alt={`MintexCare ${svc.name.toLowerCase()} at home`} className="w-full h-full object-cover" loading="eager" />
                  ) : (
                    <div className="w-full h-full relative flex items-center justify-center bg-accent">
                      <div className="absolute inset-12 rounded-full border border-accent-foreground/10" />
                      <div className="absolute inset-24 rounded-full border border-accent-foreground/10" />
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
            HIGHLIGHTS — open columns between hairlines (was 3 cards)
        ══════════════════════════════════════ */}
        <section className="pb-12 md:pb-14">
          <div className="container mx-auto px-6 md:px-10">
            <ul className="grid md:grid-cols-3 border-y border-border">
              {page.highlights.map((h, i) => (
                <li
                  key={h.title}
                  className={`py-7 md:px-8 ${i === 0 ? "md:pl-0" : "border-t md:border-t-0 md:border-l border-border"} ${i === page.highlights.length - 1 ? "md:pr-0" : ""}`}
                >
                  <CheckCircle2 className="w-7 h-7 text-primary mb-4" strokeWidth={1.75} aria-hidden="true" />
                  <p className="font-bold text-foreground text-lg leading-snug">{h.title}</p>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{h.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ══════════════════════════════════════
            WHAT'S INCLUDED
        ══════════════════════════════════════ */}
        <section className="py-14 md:py-20 bg-surface">
          <div className="container mx-auto px-6 md:px-10">
            <div className="grid lg:grid-cols-[1fr_360px] gap-10 xl:gap-14 items-start">
              <div>
                {/* Label hidden per audit: <div className="el-eyebrow mb-3">What's included</div> */}
                <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight mb-3">
                  How we help with {svc.name.split(" (")[0].toLowerCase()}
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-8 max-w-2xl">
                  Every plan is personalized. These are the most common ways we help, and we'll tailor the
                  details to your loved one during the free in-home assessment.
                </p>

                <ul className="grid sm:grid-cols-2 gap-x-10 border-t border-border">
                  {page.included.map(item => (
                    <li key={item} className="flex items-start gap-3 py-4 border-b border-border">
                      <Check className="w-4 h-4 text-primary shrink-0 mt-1" strokeWidth={2.5} aria-hidden="true" />
                      <p className="text-foreground leading-snug">{item}</p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Promise panel — kept as the one panel on this page (it carries the action) */}
              <div className="lg:sticky lg:top-32">
                <div className="rounded-xl p-7 bg-background border border-border">
                  <Icon className="w-9 h-9 text-primary mb-5" strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="text-xl font-bold text-foreground mb-5 leading-snug">Every MintexCare plan includes</h3>
                  <ul className="mb-7 border-t border-border">
                    {PROMISES.map(({ icon: I, text }) => (
                      <li key={text} className="flex items-start gap-3 py-3 border-b border-border text-base text-foreground">
                        <I className="w-4 h-4 mt-1 shrink-0 text-primary" aria-hidden="true" />
                        {text}
                      </li>
                    ))}
                  </ul>
                  <Link to={`/free-consultation?service=${svc.slug}`} className="el-btn-primary w-full group">
                    Book a Free Consultation <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════
            RIGHT FOR YOU + HOW IT WORKS
        ══════════════════════════════════════ */}
        <section className="py-14 md:py-20">
          <div className="container mx-auto px-6 md:px-10">
            <div className="grid lg:grid-cols-2 gap-12 xl:gap-20">

              {/* Is it right for you */}
              <div>
                {/* Label hidden per audit: <div className="el-eyebrow mb-3">Is it right for you?</div> */}
                <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight mb-3">
                  Signs it may be time for help
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-7">
                  {svc.name} may be a good fit if any of these sound familiar. Not sure? Call us and we'll talk it
                  through, with no obligation.
                </p>
                <ul className="border-t border-border">
                  {page.rightFor.map(item => (
                    <li key={item} className="flex items-start gap-3 py-4 border-b border-border">
                      <Check className="w-4 h-4 text-primary shrink-0 mt-1" strokeWidth={2.5} aria-hidden="true" />
                      <span className="text-foreground leading-snug">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* How it works — numbers on a vertical line (same idea as the home page) */}
              <div>
                {/* Label hidden per audit: <div className="el-eyebrow mb-3">How it works</div> */}
                <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight mb-8">How to get started</h2>
                <ol>
                  {STEPS.map(({ title, text }, i) => {
                    const last = i === STEPS.length - 1;
                    return (
                      <li key={title} className={`flex gap-5 ${last ? "" : "pb-7"}`}>
                        <div className="flex flex-col items-center shrink-0 w-9">
                          <span className="font-serif font-bold text-primary text-4xl leading-none">
                            <span className="sr-only">Step </span>{i + 1}
                          </span>
                          {!last && <span aria-hidden="true" className="flex-1 w-0.5 mt-3 bg-primary/25 rounded-full" />}
                        </div>
                        <div className="pt-1">
                          <p className="font-bold text-foreground text-lg mb-1">{title}</p>
                          <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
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
            FAQ — heading left, questions as divided rows right
        ══════════════════════════════════════ */}
        <section className="py-14 md:py-20 bg-surface">
          <div className="container mx-auto px-6 md:px-10">
            {/* Heading left (sticks while you read the questions), numbered divided rows right */}
            <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] gap-8 lg:gap-16 items-start">
              <div className="lg:sticky lg:top-32 lg:pt-4">
                {/* Label hidden per audit: <div className="el-eyebrow mb-3">FAQ</div> */}
                <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">
                  Questions about {svc.name.split(" (")[0]}
                </h2>
                <span aria-hidden="true" className="block h-1 w-14 bg-primary rounded-full mt-5" />
              </div>

              <div className="border-t border-border">
                {page.faqs.map((f, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={f.q} className="border-b border-border">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? null : i)}
                        aria-expanded={open}
                        aria-controls={`faq-${i}`}
                        className="w-full flex items-center gap-4 md:gap-5 text-left py-5 md:py-6 group"
                      >
                        <span aria-hidden="true" className="w-7 shrink-0 text-sm font-bold tabular-nums text-primary/60">{String(i + 1).padStart(2, "0")}</span>
                        <span className={`flex-1 text-[17px] font-semibold leading-snug transition-colors ${open ? "text-primary" : "text-foreground group-hover:text-primary"}`}>{f.q}</span>
                        <ChevronDown className={`h-5 w-5 shrink-0 text-primary transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                      </button>
                      {/* Answer stays in the HTML when closed so search engines can read it. */}
                      <div id={`faq-${i}`} className="grid transition-all duration-300 ease-out" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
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

        {/* ══════════════════════════════════════
            RELATED SERVICES — plain list with icons (was icon cards)
        ══════════════════════════════════════ */}
        <section className="py-14 md:py-20">
          <div className="container mx-auto px-6 md:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                {/* Label hidden per audit: <div className="el-eyebrow mb-3">Related services</div> */}
                <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">Often combined with</h2>
              </div>
              <Link to="/services" className="el-link group self-start md:self-auto">
                View all services <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <ul className="grid md:grid-cols-3 gap-x-10 border-t border-border">
              {related.map(r => {
                const RIcon = r.icon;
                return (
                  <li key={r.slug} className="border-b border-border">
                    <Link to={`/services/${r.slug}`}
                      className="group h-full flex flex-col py-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm">
                      <RIcon className="w-7 h-7 text-primary mb-4" strokeWidth={1.75} aria-hidden="true" />
                      <p className="text-sm font-semibold text-muted-foreground mb-1">{SERVICE_GROUP_LABEL[r.group]}</p>
                      <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">{r.name}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed flex-1">{r.short}</p>
                      <span className="inline-flex items-center gap-1.5 text-base font-bold text-primary mt-3">
                        Learn more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ══════════════════════════════════════
            CTA BAND (call · WhatsApp · free consultation) — full width, no rounded box
        ══════════════════════════════════════ */}
        <section className="py-12 md:py-16 bg-accent">
          <div className="container mx-auto px-6 md:px-10">
            <div className="grid lg:grid-cols-[1fr_auto] gap-8 lg:gap-14 items-center">
              <div className="max-w-2xl">
                <div className="el-eyebrow mb-3">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  We're here Mon–Fri, 9 AM – 5 PM
                </div>
                <h2 className="text-2xl md:text-4xl font-bold text-accent-foreground leading-snug mb-3">
                  Talk to us about {svc.name.split(" (")[0].toLowerCase()} for your loved one
                </h2>
                <p className="text-accent-foreground/75 text-base leading-relaxed">
                  A care coordinator will answer your questions and arrange a free in-home assessment, with no obligation.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:flex-wrap items-stretch gap-3 [&>*]:whitespace-nowrap">
                <a href={`tel:+1${tel}`} className="el-btn-primary">
                  <Phone className="h-4 w-4" /> Call {contactInfo.phone}
                </a>
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
                  className="el-btn bg-background text-foreground hover:text-primary">
                  <MessageCircle className="h-4 w-4" /> WhatsApp Us
                </a>
                <Link to={`/free-consultation?service=${svc.slug}`}
                  className="el-btn bg-background text-foreground hover:text-primary">
                  Free Consultation <ArrowRight className="h-4 w-4" />
                </Link>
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

export default ServiceDetail;
