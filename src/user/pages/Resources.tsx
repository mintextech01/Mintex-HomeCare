import { WHATSAPP_URL } from "@/config/contact";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { useAdmin } from "@/contexts/AdminContext";
import { FAQ_GROUPS, type FaqItem } from "@/data/faqs";
import { SERVICE_INDEX } from "@/data/serviceIndex";
import { COUNTIES } from "@/data/areas";
import { STAFFING_ROLES } from "@/data/staffing";
import { CHECKLISTS, guidePath, type Checklist } from "@/data/guides";
import { publishedPosts, type BlogPost } from "@/data/blog";
import {
  ArrowRight, Phone, MessageCircle, Search, X, BookOpen, HelpCircle, ListChecks, PhoneCall, ClipboardList,
  UserCheck, HeartPulse, Pill as PillIcon, Stethoscope, FileText, CalendarDays, Heart, ChevronDown,
  MapPin, Building2, Briefcase, Sparkles, Check, ShieldCheck, Printer, RotateCcw, Newspaper, DollarSign,
} from "lucide-react";
import {
  Badge, TwoTone, SectionHead, PillLink, CallPill, Crumbs, CtaPanel,
  CARD, CARD_HOVER, ICON_CIRCLE, DIVIDE, LINE, TEXT_INK, TEXT_MUTED, HERO_BG, PHOTO_SHADOW,
  SplitSection, RowGrid, RowCard, ROW_CARD, HERO_PANEL,
} from "@/components/site/ui";

// /resources (hub + site search), /how-it-works and /faq share this chunk.

/* ════════════════════════════════════════════
   SHARED PIECES
   ════════════════════════════════════════════ */

/** Page hero: breadcrumb, badge, two-tone h1 and whatever follows (intro, buttons). */
const PageHero = ({ trail, pill, children }: {
  trail: { label: string; to?: string }[]; pill: string; children: ReactNode;
}) => (
  <section className={`pt-32 md:pt-40 pb-10 md:pb-14 ${HERO_BG}`}>
    <div className="container mx-auto px-6 md:px-10">
      <div className="max-w-3xl">
        <Crumbs items={trail} />
        <Badge>{pill}</Badge>
        {children}
      </div>
    </div>
  </section>
);

const HERO_INTRO = `${TEXT_MUTED} text-base md:text-[17px] leading-relaxed max-w-[600px]`;

/** Closing call-to-action: the shared mist-blue panel (same as the Areas pages). */
const CtaBlock = ({ tel, phone, light, bold, text }: { tel: string; phone: string; light: ReactNode; bold: ReactNode; text: string }) => (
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
        note="We're here Mon–Fri, 9 AM – 5 PM"
        extra={<a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-primary underline-offset-4 ">
          <MessageCircle className="h-4 w-4" /> WhatsApp Us</a>}
      />
    </div>
  </section>
);

/** White card linking to a related page, icon in a mist circle. */
const LinkBanner = ({ to, icon, title, text }: { to: string; icon: typeof BookOpen; title: string; text: string }) => (
  <RowCard to={to} icon={icon} title={title} text={text} as="p" />
);

/**
 * FAQ question as a white card (same as the service pages): question turns blue when open,
 * chevron in a mist circle. The answer stays in the HTML when closed.
 */
const FaqRow = ({ item, index, open, onToggle, idPrefix }: { item: FaqItem; index: number; open: boolean; onToggle: () => void; idPrefix: string }) => (
  <div className={`rounded-2xl ${CARD} ${open ? "border-primary/40" : ""} transition-colors`}>
    <h3 className="m-0">
      <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={`${idPrefix}-${index}`}
        className="w-full flex items-center gap-4 text-left px-5 py-4 md:px-6 md:py-5 group">
        <span className={`flex-1 text-base md:text-[17px] font-semibold leading-snug transition-colors ${open ? "text-primary" : `${TEXT_INK} `}`}>{item.q}</span>
        <span className={`${ICON_CIRCLE} h-8 w-8`}>
          <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
    </h3>
    <div id={`${idPrefix}-${index}`} className="grid transition-all duration-300 ease-out" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
      <div className="overflow-hidden">
        <div className="px-5 md:px-6 pb-5 pr-14">
          <p className={`${TEXT_MUTED} leading-relaxed`}>{item.a}</p>
          {item.link && (
            <Link to={item.link.to} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary mt-3">
              {item.link.label} <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  </div>
);

/* ════════════════════════════════════════════
   SITE SEARCH (used on /resources)
   ════════════════════════════════════════════ */

interface SearchEntry { title: string; text: string; to: string; kind: string; icon: typeof BookOpen }

const SEARCH_INDEX: SearchEntry[] = [
  { title: "How It Works", text: "Getting started with home care: free consultation, in-home assessment, care plan, caregiver match", to: "/how-it-works", kind: "Guide", icon: ListChecks },
  { title: "Frequently Asked Questions", text: "Answers about services, caregivers, scheduling, costs, service area", to: "/faq", kind: "FAQ", icon: HelpCircle },
  { title: "Free Consultation", text: "Request a free home care consultation and in-home assessment", to: "/free-consultation", kind: "Page", icon: CalendarDays },
  { title: "All Care Services", text: "In-home care and specialized clinical services", to: "/services", kind: "Page", icon: Stethoscope },
  { title: "Areas We Serve", text: "All 21 New Jersey counties and towns", to: "/areas-we-serve", kind: "Page", icon: MapPin },
  { title: "Facility Staffing", text: "HHA CNA LPN RN staffing for nursing homes assisted living rehab", to: "/facility-staffing", kind: "Page", icon: Building2 },
  { title: "Request Facility Staff", text: "Staffing request form for facilities", to: "/facility-staffing/request-staff", kind: "Page", icon: Building2 },
  { title: "Open Positions", text: "Caregiver and nursing jobs, apply online", to: "/careers/jobs", kind: "Careers", icon: Briefcase },
  { title: "About MintexCare", text: "Our story, mission and team in Edison NJ", to: "/about", kind: "Page", icon: Heart },
  { title: "Why MintexCare", text: "Licensed by the State of New Jersey, bonded, insured, RN supervision, caregiver screening, background check, drug test, TB test, trust, safety", to: "/about/why-mintexcare", kind: "Page", icon: ShieldCheck },
  { title: "Reviews & Testimonials", text: "What families say, testimonials, reviews, experience", to: "/reviews", kind: "Page", icon: Heart },
  { title: "Contact", text: "Phone, email, office address, directions", to: "/contact", kind: "Page", icon: Phone },
  { title: "Privacy Policy", text: "How we protect your information", to: "/privacy-policy", kind: "Legal", icon: ShieldCheck },
  { title: "HIPAA Notice of Privacy Practices", text: "Health information privacy rights", to: "/hipaa-notice", kind: "Legal", icon: ShieldCheck },
  ...SERVICE_INDEX.map(s => ({ title: s.name, text: s.short, to: `/services/${s.slug}`, kind: "Service", icon: s.icon })),
  ...COUNTIES.map(c => ({ title: `${c.name} County`, text: `Home care in ${c.name} County NJ: ${c.towns.join(", ")}`, to: `/areas-we-serve/${c.slug}`, kind: "Area", icon: MapPin })),
  ...STAFFING_ROLES.map(r => ({ title: `${r.title} (${r.code}) staffing`, text: r.summary, to: `/facility-staffing/roles#${r.code.toLowerCase()}`, kind: "Staffing", icon: r.icon })),
  ...FAQ_GROUPS.flatMap(g => g.items.map(i => ({ title: i.q, text: i.a, to: `/faq#${g.id}`, kind: "FAQ", icon: HelpCircle }))),
  { title: "Family Guides & Checklists", text: "Printable checklists for families: home safety, hospital discharge, agency questions, caregiver burnout", to: "/resources/guides", kind: "Guide", icon: ListChecks },
  ...CHECKLISTS.map(c => ({ title: c.title, text: `${c.intro} ${c.groups.flatMap(g => g.items).join(" ")}`, to: guidePath(c), kind: "Checklist", icon: c.icon })),
  { title: "Insights", text: "Blog articles and advice for families planning home care", to: "/blog", kind: "Blog", icon: Newspaper },
  { title: "Costs & Payment", text: "Paying for home care, price, cost, quote, payment options", to: "/paying-for-care", kind: "Page", icon: DollarSign },
  { title: "Cost of Home Care in NJ", text: "What affects the price of home care, rates, hourly, live-in, 24-hour, nursing, free quote", to: "/paying-for-care/cost", kind: "Page", icon: DollarSign },
  { title: "Private Pay", text: "Pay by check, credit card, debit card, ACH bank transfer, Zelle or cash", to: "/paying-for-care/private-pay", kind: "Page", icon: DollarSign },
];

/** Articles come live from Admin → Blog Articles, so they are added to the search at runtime. */
const articleEntries = (posts: BlogPost[]): SearchEntry[] =>
  publishedPosts(posts).map(p => ({ title: p.title, text: `${p.description} ${p.sections.map(s => s.heading).join(" ")}`, to: `/blog/${p.slug}`, kind: "Article", icon: Newspaper }));

const searchSite = (query: string, extra: SearchEntry[] = []) => {
  const words = query.toLowerCase().split(/\s+/).filter(w => w.length > 1);
  if (words.length === 0) return [];
  return [...SEARCH_INDEX, ...extra]
    .map(e => {
      const title = e.title.toLowerCase(), text = e.text.toLowerCase();
      if (!words.every(w => title.includes(w) || text.includes(w))) return null;
      // Title matches rank above body matches.
      return { e, score: words.reduce((s, w) => s + (title.includes(w) ? 3 : 1), 0) };
    })
    .filter((r): r is { e: SearchEntry; score: number } => !!r)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(r => r.e);
};

/* ════════════════════════════════════════════
   /resources
   ════════════════════════════════════════════ */

const HUB_CARDS = [
  { to: "/how-it-works", icon: ListChecks, title: "How It Works", text: "The four simple steps from your first call to care at home, and what to have ready." },
  { to: "/faq", icon: HelpCircle, title: "Frequently Asked Questions", text: "Answers about services, caregivers, scheduling, costs and the areas we serve." },
  { to: "/resources/guides", icon: ClipboardList, title: "Family Guides & Checklists", text: "Printable checklists for home safety, hospital discharge and choosing an agency." },
  { to: "/blog", icon: Newspaper, title: "Insights", text: "Practical advice for families, from spotting the signs to planning care." },
  { to: "/services", icon: Stethoscope, title: "Care Services Guide", text: "What each service includes and who it helps, from personal care to skilled nursing." },
  { to: "/areas-we-serve", icon: MapPin, title: "Areas We Serve", text: "Check whether we cover your town across all 21 New Jersey counties." },
];

const Hub = ({ tel, phone }: { tel: string; phone: string }) => {
  const [query, setQuery] = useState("");
  const { blogPosts } = useAdmin();
  const articles = useMemo(() => articleEntries(blogPosts), [blogPosts]);
  const results = useMemo(() => searchSite(query, articles), [query, articles]);
  const searching = query.trim().length >= 2;

  return (
    <>
      <section className={`pt-32 md:pt-40 pb-10 md:pb-14 ${HERO_BG}`}>
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-2 gap-10 xl:gap-12 items-center">
            <div>
              <Crumbs items={[{ label: "Home", to: "/" }, { label: "Resources" }]} />
              <Badge>Family resources</Badge>
              <TwoTone as="h1" size="hero" breakLine light="Help and resources" bold="for families" className="mb-5" />
              <p className={HERO_INTRO}>
                Whether you're planning ahead or sorting things out at 11 PM after a worrying phone call, start here. Everything on this page is free.
              </p>
            </div>

            {/* Site search: white card on the right (same as the Areas town finder) */}
            <div className="relative w-full max-w-[640px] mx-auto lg:max-w-none lg:mx-0">
              <div className={`rounded-3xl p-6 sm:p-8 ${CARD} ${PHOTO_SHADOW}`}>
                <label htmlFor="site-search" className="sr-only">Search the MintexCare website</label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary" />
                  <input id="site-search" type="search" autoComplete="off" value={query} onChange={e => setQuery(e.target.value)}
                    placeholder="Search services, towns, questions…"
                    className={`w-full h-14 rounded-full pl-12 pr-11 bg-[#F6F9FD] dark:bg-[rgba(255,255,255,0.05)] border ${LINE} ${TEXT_INK} placeholder:text-muted-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 [&::-webkit-search-cancel-button]:appearance-none`} />
                  {query && (
                    <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-muted-foreground">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div aria-live="polite" className={searching ? "mt-3" : ""}>
                  {searching && (
                    results.length > 0 ? (
                      <ul className={`rounded-2xl overflow-hidden ${CARD} divide-y ${DIVIDE}`}>
                        {results.map(r => (
                          <li key={r.to + r.title}>
                            <Link to={r.to} className="group flex items-center gap-3 px-4 py-3 transition-colors">
                              <r.icon className="h-4 w-4 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
                              <span className="flex-1 min-w-0">
                                <span className={`block text-sm font-semibold ${TEXT_INK}  transition-colors truncate`}>{r.title}</span>
                                <span className={`block text-xs ${TEXT_MUTED} truncate`}>{r.text}</span>
                              </span>
                              <span className={`text-xs font-semibold ${TEXT_MUTED} shrink-0`}>{r.kind}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className={`text-sm ${TEXT_INK} rounded-2xl px-4 py-3 bg-[#F6F9FD] dark:bg-[rgba(255,255,255,0.05)]`}>
                        No results for "{query.trim()}". Try another word, or{" "}
                        <a href={`tel:+1${tel}`} className="font-bold text-primary underline underline-offset-4">call us at {phone}</a>, we're happy to help.
                      </p>
                    )
                  )}
                </div>
                {!searching && (
                  <div className={`flex flex-wrap gap-2 mt-5 pt-5 border-t ${LINE}`}>
                    {["live-in care", "skilled nursing", "Edison", "cost", "caregivers"].map(s => (
                      <button key={s} type="button" onClick={() => setQuery(s)}
                        className={`text-xs font-semibold rounded-full px-3.5 py-1.5 ${CARD} ${TEXT_INK} ${CARD_HOVER} `}>
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Guide directory: homepage layout, heading left (stays in view), cards right */}
      <SplitSection
        badge="Guides"
        light="Start with"
        bold="our guides"
        intro="Everything a family needs to plan care at home, in one place."
      >
        <RowGrid>
          {HUB_CARDS.map(({ to, icon, title, text }) => (
            <li key={to}>
              <RowCard to={to} icon={icon} title={title} text={text} as="h3" linkLabel={`${title}: read more`} />
            </li>
          ))}
        </RowGrid>
      </SplitSection>

      {/* Checklists: flipped, cards left, heading right; each opens its own page */}
      <SplitSection
        flip
        badge="Checklists"
        light="Free printable"
        bold="checklists"
        intro="Tick them off on screen or print them for the fridge."
        after={<PillLink to="/resources/guides">All checklists</PillLink>}
      >
        <RowGrid>
          {CHECKLISTS.map(c => (
            <li key={c.id}>
              <RowCard to={guidePath(c)} icon={c.icon} title={c.title} text={c.intro} as="h3" linkLabel={`${c.title}: open checklist`} />
            </li>
          ))}
        </RowGrid>
      </SplitSection>

      {/* Popular questions: heading left, question cards right */}
      <SplitSection
        badge="FAQ"
        light="Popular"
        bold="questions"
        after={<PillLink to="/faq">All FAQs</PillLink>}
      >
        <RowGrid>
          {FAQ_GROUPS.slice(0, 4).map(g => g.items[0]).map(item => (
            <li key={item.q}>
              <RowCard to="/faq" icon={HelpCircle} title={item.q} as="p" />
            </li>
          ))}
        </RowGrid>
      </SplitSection>

      <CtaBlock tel={tel} phone={phone} light="Still have" bold="questions?" text="Our care coordinators are happy to talk through your situation, with no obligation." />
    </>
  );
};

/* ════════════════════════════════════════════
   /how-it-works
   ════════════════════════════════════════════ */

const STEPS = [
  { icon: PhoneCall, title: "Reach out", time: "Day 1", text: "Call us Monday to Friday, 9 AM to 5 PM, message us on WhatsApp, or request a free consultation online. A care coordinator listens to your situation, answers your questions and explains the options. You don't need to have it all figured out. That's our job." },
  { icon: ClipboardList, title: "Free in-home assessment", time: "Within days", text: "We visit your loved one at home to understand their health, daily routine, home safety and what matters most to them. It's free, with no obligation." },
  { icon: UserCheck, title: "Care plan & caregiver match", time: "Before care starts", text: "We write a personal care plan, agree the schedule with you, and match a caregiver or nurse by skills and personality." },
  { icon: HeartPulse, title: "Care begins, with ongoing support", time: "Ongoing", text: "Care starts on the date you agreed. Nurses oversee the plan, check in regularly and update it as needs change. You can reach our office on weekdays during business hours." },
];

const PREPARE = [
  { icon: PillIcon, text: "Current medications and doses" },
  { icon: Stethoscope, text: "Doctors' names and contact details" },
  { icon: FileText, text: "Hospital or rehab discharge papers, if any" },
  { icon: CalendarDays, text: "The days and hours you need help" },
  { icon: Heart, text: "Routines, likes and dislikes (yes, include \"no talking before coffee\")" },
  { icon: ShieldCheck, text: "Any insurance or benefit information" },
];

const HowItWorks = ({ tel, phone }: { tel: string; phone: string }) => (
  <>
    <PageHero trail={[{ label: "Home", to: "/" }, { label: "Resources", to: "/resources" }, { label: "How It Works" }]} pill="Getting started">
      <TwoTone as="h1" size="hero" breakLine light="How home care" bold="with MintexCare works" className="mb-5" />
      <p className={`${HERO_INTRO} mb-8`}>
        Starting home care can feel like a big step. In practice, it's four small ones, and the first
        two cost nothing.
      </p>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <PillLink to="/free-consultation">Start with a Free Consultation</PillLink>
        <CallPill tel={tel}>Call {phone}</CallPill>
      </div>
    </PageHero>

    {/* Steps: homepage-style row cards with blue number circles; each step's icon and timing kept */}
    <section className="pb-12 md:pb-16">
      <div className="container mx-auto px-6 md:px-10">
        <ol className="grid md:grid-cols-2 gap-3 md:gap-4">
          {STEPS.map(({ icon: I, title, time, text }, i) => (
            <li key={title} className={`flex h-full items-start gap-4 rounded-2xl p-4 md:p-5 ${ROW_CARD}`}>
              <span className="grid place-items-center h-14 w-14 shrink-0 rounded-full bg-primary text-white font-bold text-lg">
                <span className="sr-only">Step </span>{i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <I className="w-4 h-4 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className="text-xs font-semibold text-primary">{time}</span>
                </div>
                <h2 className={`font-bold text-base md:text-lg ${TEXT_INK} leading-snug mb-1`}>{title}</h2>
                <p className={`text-[13px] md:text-sm ${TEXT_MUTED} leading-relaxed`}>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>

    {/* Prepare + promises */}
    <section className="py-12 md:py-16">
      <div className="container mx-auto px-6 md:px-10">
        <div className="grid lg:grid-cols-[1fr_360px] gap-10 xl:gap-14 items-start">
          <div>
            <SectionHead
              badge="Before the assessment"
              light="What to"
              bold="have ready"
              intro="Helpful, not required. These help us build an accurate plan at the first visit."
              className="mb-7"
            />
            <RowGrid>
              {PREPARE.map(({ icon, text }) => (
                <li key={text}>
                  <RowCard icon={icon} title={text} as="p" />
                </li>
              ))}
            </RowGrid>
          </div>
          <div className="lg:sticky lg:top-32">
            {/* Promise card: the hero's white panel with a hairline tick list */}
            <div className={`${HERO_PANEL} p-6 md:p-8`}>
              <span className={`${ICON_CIRCLE} h-12 w-12 mb-5`}><Sparkles className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" /></span>
              <h3 className={`text-xl font-bold ${TEXT_INK} leading-snug`}>Our promise to your family</h3>
              <ul className={`mt-5 pt-5 mb-7 border-t ${LINE} flex flex-col gap-3`}>
                {[
                  "Free consultation and assessment, no obligation",
                  "Clear pricing before care begins",
                  "Background-checked, trained caregivers",
                  "Care plans overseen by registered nurses",
                  "Change hours or services at any time",
                  "Office open Mon–Fri, 9 AM – 5 PM",
                ].map(t => (
                  <li key={t} className={`flex items-start gap-2.5 text-sm font-medium ${TEXT_INK}`}>
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" strokeWidth={2.5} aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
              <PillLink to="/free-consultation" className="w-full">Book a Free Consultation</PillLink>
            </div>
          </div>
        </div>

        <div className="mt-10 grid md:grid-cols-2 gap-4">
          <LinkBanner to="/faq" icon={HelpCircle} title="Have more questions?" text="Read our frequently asked questions." />
          <LinkBanner to="/facility-staffing" icon={Building2} title="Staffing a care facility?" text="See how facility staffing works." />
        </div>
      </div>
    </section>

    <CtaBlock tel={tel} phone={phone} light="Ready to take the" bold="first step?" text="A care coordinator will answer your questions and set up your free in-home assessment." />
  </>
);

/* ════════════════════════════════════════════
   /faq
   ════════════════════════════════════════════ */

const Faq = ({ tel, phone }: { tel: string; phone: string }) => {
  const [open, setOpen] = useState<string | null>(`${FAQ_GROUPS[0].id}-0`);

  return (
    <>
      <PageHero trail={[{ label: "Home", to: "/" }, { label: "Resources", to: "/resources" }, { label: "FAQ" }]} pill="FAQ">
        <TwoTone as="h1" size="hero" breakLine light="Frequently asked" bold="questions" className="mb-5" />
        <p className={HERO_INTRO}>
          Answers to the questions families ask us most. Can't find yours? Call us Monday to Friday, 9 AM – 5 PM, at{" "}
          <a href={`tel:+1${tel}`} className="font-semibold text-primary underline underline-offset-4">{phone}</a>.
        </p>
      </PageHero>

      <section className="pb-12 md:pb-16 pt-2">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[260px_1fr] gap-8 lg:gap-12 items-start">
            {/* Topic list: one white card */}
            <nav aria-label="FAQ topics" className={`lg:sticky lg:top-32 rounded-2xl ${CARD} px-5 py-4 min-w-0`}>
              <p className={`text-sm font-bold ${TEXT_INK} mb-2`}>Topics</p>
              <ul className={`flex lg:flex-col gap-x-5 overflow-x-auto lg:overflow-visible lg:divide-y ${DIVIDE}`} style={{ scrollbarWidth: "none" }}>
                {FAQ_GROUPS.map(g => (
                  <li key={g.id} className="shrink-0">
                    <a href={`#${g.id}`} className={`flex items-center justify-between gap-3 py-2.5 text-sm font-medium ${TEXT_INK} transition-colors whitespace-nowrap `}>
                      {g.title} <span className={`text-xs ${TEXT_MUTED} tabular-nums`}>{g.items.length}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="space-y-10 min-w-0">
              {FAQ_GROUPS.map(g => (
                <section key={g.id} id={g.id} className="scroll-mt-32">
                  <h2 className={`text-xl md:text-2xl font-bold ${TEXT_INK} mb-4`}>{g.title}</h2>
                  <div className="space-y-3">
                    {g.items.map((item, i) => {
                      const key = `${g.id}-${i}`;
                      return <FaqRow key={key} item={item} index={i} idPrefix={g.id} open={open === key} onToggle={() => setOpen(open === key ? null : key)} />;
                    })}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBlock tel={tel} phone={phone} light="Didn't find" bold="your answer?" text="Call, message or request a free consultation. A care coordinator will help with your specific situation." />
    </>
  );
};

/* ════════════════════════════════════════════
   /resources/guides — Family Guides & Checklists
   ════════════════════════════════════════════ */

// Ticks are a per-visitor convenience only (browser storage), so they may be unavailable; never rely on them.
const loadTicks = (id: string): string[] => {
  try { return JSON.parse(localStorage.getItem(`mintexcare-checklist-${id}`) ?? "[]"); } catch { return []; }
};
const saveTicks = (id: string, ticks: string[]) => {
  try { localStorage.setItem(`mintexcare-checklist-${id}`, JSON.stringify(ticks)); } catch { /* storage unavailable */ }
};

/** Prints just this checklist (see the print rules for [data-print-area] in index.css). */
const printChecklist = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.setAttribute("data-print-area", "active");
  document.body.setAttribute("data-printing", "");
  const done = () => {
    el.removeAttribute("data-print-area");
    document.body.removeAttribute("data-printing");
    window.removeEventListener("afterprint", done);
  };
  window.addEventListener("afterprint", done);
  window.print();
};

const ChecklistCard = ({ c, linkTitle = false }: { c: Checklist; linkTitle?: boolean }) => {
  const [ticks, setTicks] = useState<string[]>([]);
  useEffect(() => { setTicks(loadTicks(c.id)); }, [c.id]);
  const total = c.groups.reduce((n, g) => n + g.items.length, 0);
  const toggle = (item: string) => {
    const next = ticks.includes(item) ? ticks.filter(t => t !== item) : [...ticks, item];
    setTicks(next);
    saveTicks(c.id, next);
  };
  const Icon = c.icon;

  return (
    // One white card per checklist: icon in a mist circle, blue progress bar, pill buttons.
    <article id={c.id} className={`scroll-mt-32 rounded-3xl ${CARD} overflow-hidden`}>
      <div className={`px-5 md:px-8 py-6 md:py-7 border-b ${LINE}`}>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
          <span className={`${ICON_CIRCLE} h-12 w-12`}><Icon className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" /></span>
          <div className="flex-1">
            <h2 className={`text-xl md:text-2xl font-bold ${TEXT_INK}`}>
              {linkTitle ? <Link to={guidePath(c)} className="transition-colors ">{c.title}</Link> : c.title}
            </h2>
            <p className={`${TEXT_MUTED} text-sm mt-1 leading-relaxed`}>{c.intro}</p>
          </div>
        </div>
        {/* Progress */}
        <div className="mt-5 flex items-center gap-4" data-print-hide>
          <div className="flex-1 h-2 rounded-full overflow-hidden bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)]">
            <div className="h-full rounded-full transition-all duration-500 bg-primary" style={{ width: `${(ticks.length / total) * 100}%` }} />
          </div>
          <span className={`text-sm font-semibold ${TEXT_INK} whitespace-nowrap`}>{ticks.length} of {total} done</span>
        </div>
      </div>

      <div className="p-5 md:p-8 grid md:grid-cols-2 gap-x-10 gap-y-7">
        {c.groups.map(g => (
          <div key={g.heading}>
            <h3 className="text-sm font-bold text-primary mb-3">{g.heading}</h3>
            <ul className="space-y-1.5">
              {g.items.map(item => {
                const checked = ticks.includes(item);
                return (
                  <li key={item}>
                    <label className={`flex items-start gap-3 rounded-xl px-3 py-2.5 cursor-pointer transition-colors ${checked ? "bg-[#F6F9FD] dark:bg-[rgba(255,255,255,0.05)]" : ""}`}>
                      <input type="checkbox" checked={checked} onChange={() => toggle(item)}
                        className="mt-0.5 h-5 w-5 shrink-0 rounded border-border accent-[hsl(var(--primary))] cursor-pointer" />
                      <span className={`leading-snug ${checked ? `${TEXT_MUTED} line-through` : TEXT_INK}`}>{item}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="px-5 md:px-8 pb-6 flex flex-wrap items-center gap-3" data-print-hide>
        <button type="button" onClick={() => printChecklist(c.id)}
          className="inline-flex items-center justify-center gap-2 min-h-11 rounded-full bg-primary px-5 text-sm font-semibold text-white shadow-lg transition-colors  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
          <Printer className="h-4 w-4" /> Print checklist
        </button>
        {ticks.length > 0 && (
          <button type="button" onClick={() => { setTicks([]); saveTicks(c.id, []); }}
            className={`inline-flex items-center justify-center gap-2 min-h-11 rounded-full px-5 text-sm font-semibold ${CARD} text-[#0F2A4F] dark:text-white transition-colors `}>
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
        )}
        {c.related && (
          <Link to={c.related.to} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary ml-auto">
            {c.related.label} <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </article>
  );
};

const Guides = ({ tel, phone }: { tel: string; phone: string }) => (
  <>
    <PageHero trail={[{ label: "Home", to: "/" }, { label: "Resources", to: "/resources" }, { label: "Family Guides" }]} pill="Free checklists">
      <TwoTone as="h1" size="hero" breakLine light="Family guides" bold="& checklists" className="mb-5" />
      <p className={`${HERO_INTRO} mb-8`}>
        Four printable checklists we wish every family had before they needed them. Tick them off on screen or
        print them for the fridge.
      </p>
      <div className="flex flex-wrap gap-2">
        {CHECKLISTS.map(c => (
          <Link key={c.id} to={guidePath(c)} className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold ${CARD} ${TEXT_INK} ${CARD_HOVER} `}>
            <c.icon className="h-4 w-4 text-primary" /> {c.title}
          </Link>
        ))}
      </div>
    </PageHero>

    <section className="pb-12 md:pb-16 pt-2">
      <div className="container mx-auto px-6 md:px-10 space-y-5">
        {CHECKLISTS.map(c => (
          <div key={c.id}><ChecklistCard c={c} linkTitle /></div>
        ))}
        <p className={`text-xs ${TEXT_MUTED} text-center leading-relaxed max-w-2xl mx-auto pt-3`}>
          These checklists are general information, not medical advice. Always follow the guidance of your loved one's
          doctors and care team, and call 911 in an emergency.
        </p>
      </div>
    </section>

    <CtaBlock tel={tel} phone={phone} light="Want a" bold="professional opinion?" text="A free in-home assessment covers safety, daily needs and the right level of care, with no obligation." />
  </>
);

/* ════════════════════════════════════════════
   /resources/guides/{slug} — one checklist on its own page
   ════════════════════════════════════════════ */

const GuideDetail = ({ c, tel, phone }: { c: Checklist; tel: string; phone: string }) => (
  <>
    <PageHero trail={[{ label: "Home", to: "/" }, { label: "Resources", to: "/resources" }, { label: "Family Guides", to: "/resources/guides" }, { label: c.title }]} pill="Free printable checklist">
      <TwoTone as="h1" size="hero" breakLine light="Free printable" bold={c.title} className="mb-5" />
      <p className={`${HERO_INTRO} mb-8`}>{c.intro} Tick items off on screen, or print it (choose "Save as PDF" to download a copy).</p>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <PillLink to="/free-consultation">Free Consultation</PillLink>
        <CallPill tel={tel}>Call {phone}</CallPill>
      </div>
    </PageHero>

    <section className="pb-12 md:pb-16 pt-2">
      <div className="container mx-auto px-6 md:px-10 space-y-5">
        <ChecklistCard c={c} />
        <p className={`text-xs ${TEXT_MUTED} text-center leading-relaxed max-w-2xl mx-auto pt-3`}>
          This checklist is general information, not medical advice. Always follow the guidance of your loved one's
          doctors and care team, and call 911 in an emergency.
        </p>
      </div>
    </section>

    <SplitSection light="More free" bold="checklists" after={<PillLink to="/resources/guides">All checklists</PillLink>}>
      <RowGrid>
        {CHECKLISTS.filter(o => o.id !== c.id).map(o => (
          <li key={o.id}><RowCard to={guidePath(o)} icon={o.icon} title={o.title} text={o.intro} as="p" /></li>
        ))}
      </RowGrid>
    </SplitSection>

    <CtaBlock tel={tel} phone={phone} light="Want a" bold="professional opinion?" text="A free in-home assessment covers safety, daily needs and the right level of care, with no obligation." />
  </>
);

/* ════════════════════════════════════════════
   PAGE
   ════════════════════════════════════════════ */

const FAQ_SCHEMA_ID = "faq-page-schema";

const Resources = () => {
  const { pathname, hash } = useLocation();
  const { contactInfo } = useAdmin();
  const tel = contactInfo.phone.replace(/[^\d+]/g, "");
  const phone = contactInfo.phone;
  const guide = CHECKLISTS.find(c => guidePath(c) === pathname);

  // App scrolls to the top on route change; then jump to a #topic if the link had one.
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 450);
    return () => clearTimeout(t);
  }, [pathname, hash]);

  // FAQPage structured data on /faq (replaces the copy already in the prerendered HTML).
  useEffect(() => {
    document.getElementById(FAQ_SCHEMA_ID)?.remove();
    if (pathname !== "/faq") return;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = FAQ_SCHEMA_ID;
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": "https://mintexcare.com/faq#faq",
      "mainEntity": FAQ_GROUPS.flatMap(g => g.items).map(i => ({ "@type": "Question", "name": i.q, "acceptedAnswer": { "@type": "Answer", "text": i.a } })),
    });
    document.head.appendChild(script);
    return () => { document.getElementById(FAQ_SCHEMA_ID)?.remove(); };
  }, [pathname]);

  return (
    <>
      <Header />
      <main className="theme-el overflow-x-clip">
        {pathname === "/how-it-works" ? <HowItWorks tel={tel} phone={phone} />
          : pathname === "/faq" ? <Faq tel={tel} phone={phone} />
          : pathname === "/resources/guides" ? <Guides tel={tel} phone={phone} />
          : guide ? <GuideDetail c={guide} tel={tel} phone={phone} />
          : <Hub tel={tel} phone={phone} />}
      </main>
      <Footer />
      <ScrollToTop />
      <WhatsAppButton />
      <AccessibilityButton />
    </>
  );
};

export default Resources;
