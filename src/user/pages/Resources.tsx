import { WHATSAPP_URL } from "@/config/contact";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import AnimatedSection from "@/components/AnimatedSection";
import { useAdmin } from "@/contexts/AdminContext";
import { FAQ_GROUPS, type FaqItem } from "@/data/faqs";
import { SERVICE_INDEX } from "@/data/serviceIndex";
import { COUNTIES } from "@/data/areas";
import { STAFFING_ROLES } from "@/data/staffing";
import { CHECKLISTS, type Checklist } from "@/data/guides";
import { publishedPosts, type BlogPost } from "@/data/blog";
import {
  ArrowRight, Phone, MessageCircle, Search, X, BookOpen, HelpCircle, ListChecks, PhoneCall, ClipboardList,
  UserCheck, HeartPulse, Pill as PillIcon, Stethoscope, FileText, CalendarDays, Heart, Clock, ChevronRight, ChevronDown,
  MapPin, Building2, Briefcase, Sparkles, Check, ShieldCheck, Printer, RotateCcw, Newspaper, DollarSign,
} from "lucide-react";
import React from "react";

// /resources (hub + site search), /how-it-works and /faq share this chunk.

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

const Pill = ({ icon: Icon, children }: { icon: typeof BookOpen; children: ReactNode }) => (
  <div className="el-eyebrow mb-3">
    <Icon className="w-3.5 h-3.5 text-primary" />
    {children}
  </div>
);

const PageHero = ({ trail, pill, pillIcon, children }: {
  trail: { label: string; to?: string }[]; pill: string; pillIcon: typeof BookOpen; children: ReactNode;
}) => (
  <section className="pt-32 md:pt-40 pb-12 md:pb-14">
    <div className="container mx-auto px-6 md:px-10">
      <AnimatedSection className="max-w-3xl">
        <Breadcrumb trail={trail} />
        <Pill icon={pillIcon}>{pill}</Pill>
        {children}
      </AnimatedSection>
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
            <Clock className="w-3.5 h-3.5 text-primary" />
            We're here Mon–Fri, 9 AM – 5 PM
          </div>
          <h2 className="text-2xl md:text-4xl font-bold text-accent-foreground leading-snug mb-3">{title}</h2>
          <p className="text-accent-foreground/75 text-base leading-relaxed">{text}</p>
        </div>
        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:flex-wrap items-stretch gap-3 [&>*]:whitespace-nowrap">
          <a href={`tel:+1${tel}`} className="el-btn-primary">
            <Phone className="h-4 w-4" /> Call {phone}
          </a>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
            className="el-btn bg-background text-foreground hover:text-primary">
            <MessageCircle className="h-4 w-4" /> WhatsApp Us
          </a>
          <Link to="/free-consultation" className="el-btn bg-background text-foreground hover:text-primary">
            Free Consultation <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  </section>
);

/** Bordered row linking to a related page, plain blue icon (was a dark card with an icon square). */
const LinkBanner = ({ to, icon: I, title, text }: { to: string; icon: typeof BookOpen; title: string; text: string }) => (
  <Link to={to} className="group flex items-center gap-4 rounded-xl border border-border bg-background p-6 hover:border-primary transition-colors">
    <I className="w-8 h-8 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
    <span className="flex-1"><span className="block font-bold text-foreground group-hover:text-primary transition-colors">{title}</span><span className="block text-sm text-muted-foreground">{text}</span></span>
    <ArrowRight className="h-5 w-5 text-primary transition-transform group-hover:translate-x-0.5" />
  </Link>
);

/**
 * FAQ question as a divided row (same style as the other FAQs on the site: blue number, question
 * turns blue when open, plain blue chevron). The answer stays in the HTML when closed.
 */
const FaqRow = ({ item, index, open, onToggle, idPrefix }: { item: FaqItem; index: number; open: boolean; onToggle: () => void; idPrefix: string }) => (
  <div className="border-b border-border">
    <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={`${idPrefix}-${index}`}
      className="w-full flex items-center gap-4 md:gap-5 text-left py-5 group">
      <span aria-hidden="true" className="w-7 shrink-0 text-sm font-bold tabular-nums text-primary/60">{String(index + 1).padStart(2, "0")}</span>
      <span className={`flex-1 text-[17px] font-semibold leading-snug transition-colors ${open ? "text-primary" : "text-foreground group-hover:text-primary"}`}>{item.q}</span>
      <ChevronDown className={`h-5 w-5 shrink-0 text-primary transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
    </button>
    <div id={`${idPrefix}-${index}`} className="grid transition-all duration-300 ease-out" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
      <div className="overflow-hidden">
        <div className="pb-6 pl-11 md:pl-12 pr-9">
          <p className="text-muted-foreground leading-relaxed">{item.a}</p>
          {item.link && (
            <Link to={item.link.to} className="group/link inline-flex items-center gap-1.5 text-sm font-bold text-primary mt-3">
              {item.link.label} <ArrowRight className="h-4 w-4 transition-transform group-hover/link:translate-x-0.5" />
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
  { title: "Areas We Serve", text: "12 New Jersey counties and towns", to: "/areas-we-serve", kind: "Page", icon: MapPin },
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
  ...CHECKLISTS.map(c => ({ title: c.title, text: `${c.intro} ${c.groups.flatMap(g => g.items).join(" ")}`, to: `/resources/guides#${c.id}`, kind: "Checklist", icon: c.icon })),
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
  { to: "/areas-we-serve", icon: MapPin, title: "Areas We Serve", text: "Check whether we cover your town across 12 New Jersey counties." },
];

const Hub = ({ tel, phone }: { tel: string; phone: string }) => {
  const [query, setQuery] = useState("");
  const { blogPosts } = useAdmin();
  const articles = useMemo(() => articleEntries(blogPosts), [blogPosts]);
  const results = useMemo(() => searchSite(query, articles), [query, articles]);
  const searching = query.trim().length >= 2;

  return (
    <>
      <section className="pt-32 md:pt-40 pb-12 md:pb-14">
        <div className="container mx-auto px-6 md:px-10">
          <AnimatedSection className="max-w-3xl mx-auto text-center">
            <div className="flex justify-center"><Breadcrumb trail={[{ label: "Home", to: "/" }, { label: "Resources" }]} /></div>
            <Pill icon={BookOpen}>Family resources</Pill>
            <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
              Help &amp; resources
            </h1>
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-9 max-w-[600px] mx-auto">
              Clear answers for families planning care at home. Search the site, or start with one of the guides below.
            </p>

            {/* Site search */}
            <div className="relative max-w-2xl mx-auto text-left">
              <label htmlFor="site-search" className="sr-only">Search the MintexCare website</label>
              <Search className="absolute left-5 top-[30px] -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input id="site-search" type="search" autoComplete="off" value={query} onChange={e => setQuery(e.target.value)}
                placeholder="Search services, towns, questions…"
                className="w-full h-[60px] rounded-full pl-14 pr-12 bg-surface border border-border text-foreground placeholder:text-muted-foreground outline-none focus:ring-4 focus:ring-accent focus:border-foreground/30 [&::-webkit-search-cancel-button]:appearance-none" />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-4 top-[30px] -translate-y-1/2 p-1.5 rounded-full text-muted-foreground">
                  <X className="h-4 w-4" />
                </button>
              )}
              <div aria-live="polite">
                {searching && (
                  <div className="mt-3 bg-background border border-border rounded-xl shadow-xl overflow-hidden">
                    {results.length > 0 ? (
                      <ul className="divide-y divide-border">
                        {results.map(r => (
                          <li key={r.to + r.title}>
                            <Link to={r.to} className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-accent/50">
                              <r.icon className="h-5 w-5 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
                              <span className="flex-1 min-w-0">
                                <span className="block font-semibold text-foreground truncate">{r.title}</span>
                                <span className="block text-xs text-muted-foreground truncate">{r.text}</span>
                              </span>
                              <span className="text-xs font-bold text-muted-foreground shrink-0">{r.kind}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="px-5 py-5 text-sm text-muted-foreground">
                        No results for "{query.trim()}". Try another word, or{" "}
                        <a href={`tel:+1${tel}`} className="font-semibold text-foreground underline underline-offset-4">call us at {phone}</a>, we're happy to help.
                      </p>
                    )}
                  </div>
                )}
              </div>
              {!searching && (
                <div className="flex flex-wrap justify-center gap-2 mt-4">
                  {["live-in care", "skilled nursing", "Edison", "cost", "caregivers"].map(s => (
                    <button key={s} type="button" onClick={() => setQuery(s)}
                      className="text-xs font-semibold text-foreground/75 bg-background border border-border rounded-full px-3.5 py-1.5 transition-colors hover:border-primary hover:text-primary">
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </AnimatedSection>
        </div>
      </section>

      <section className="py-14 md:py-20 bg-surface">
        <div className="container mx-auto px-6 md:px-10">
          {/* Guide directory: list with hairlines, icons kept plain blue (were cards with icon squares) */}
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 border-t border-border">
            {HUB_CARDS.map(({ to, icon: I, title, text }) => (
              <li key={to} className="border-b border-border">
                <Link to={to} className="group h-full flex flex-col py-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm">
                  <I className="w-7 h-7 text-primary mb-4" strokeWidth={1.75} aria-hidden="true" />
                  <h2 className="text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors">{title}</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed flex-1">{text}</p>
                  <span className="inline-flex items-center gap-1.5 text-base font-bold text-primary mt-3">
                    Read more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {/* Popular questions: divided rows (were white boxes) */}
          <div className="mt-14">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">Popular questions</h2>
              <Link to="/faq" className="el-link group self-start md:self-auto">All FAQs <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></Link>
            </div>
            <ul className="grid md:grid-cols-2 gap-x-10 border-t border-border">
              {FAQ_GROUPS.slice(0, 4).map(g => g.items[0]).map(item => (
                <li key={item.q} className="border-b border-border">
                  <Link to="/faq" className="group flex items-center gap-4 py-4">
                    <HelpCircle className="h-5 w-5 text-primary shrink-0" />
                    <span className="flex-1 font-semibold text-foreground group-hover:text-primary transition-colors">{item.q}</span>
                    <ChevronRight className="h-4 w-4 text-primary/50 group-hover:text-primary group-hover:translate-x-0.5 transition" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <CtaBlock tel={tel} phone={phone} title="Still have questions?" text="Our care coordinators are happy to talk through your situation, with no obligation." />
    </>
  );
};

/* ════════════════════════════════════════════
   /how-it-works
   ════════════════════════════════════════════ */

const STEPS = [
  { icon: PhoneCall, title: "Reach out", time: "Day 1", text: "Call us Monday to Friday, 9 AM – 5 PM, message us on WhatsApp or request a free consultation online. A care coordinator listens to what's going on, answers your questions and explains your options." },
  { icon: ClipboardList, title: "Free in-home assessment", time: "Within days", text: "We visit your loved one at home to understand their health, daily routines, home safety and what matters most to them. There's no cost and no obligation." },
  { icon: UserCheck, title: "Care plan & caregiver match", time: "Before care starts", text: "We build a personalized care plan, agree the schedule with you and match a caregiver or nurse with the right skills and personality." },
  { icon: HeartPulse, title: "Care begins, with ongoing support", time: "Ongoing", text: "Care starts on the agreed day. Our nurses oversee the care plan, check in regularly and update it as needs change, and you can reach us Monday to Friday, 9 AM – 5 PM." },
];

const PREPARE = [
  { icon: PillIcon, text: "A list of current medications and doses" },
  { icon: Stethoscope, text: "Doctors' names and contact details" },
  { icon: FileText, text: "Hospital or rehab discharge papers, if any" },
  { icon: CalendarDays, text: "The days and hours you need help" },
  { icon: Heart, text: "Routines, preferences, likes and dislikes" },
  { icon: ShieldCheck, text: "Insurance or benefit information you have" },
];

const HowItWorks = ({ tel, phone }: { tel: string; phone: string }) => (
  <>
    <PageHero trail={[{ label: "Home", to: "/" }, { label: "Resources", to: "/resources" }, { label: "How It Works" }]} pill="Getting started" pillIcon={ListChecks}>
      <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
        How home care{" "}<br />with MintexCare works
      </h1>
      <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-8 max-w-[600px]">
        Arranging care for someone you love can feel overwhelming. We keep it simple: four steps from your first
        call to a caregiver at the door, with a care coordinator guiding you the whole way.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link to="/free-consultation" className="el-btn-primary group">
          Start with a Free Consultation <ArrowRight className="h-4 w-4 transition-transform" />
        </Link>
        <a href={`tel:+1${tel}`} className="el-btn-soft">
          <Phone className="h-4 w-4" /> Call {phone}
        </a>
      </div>
    </PageHero>

    {/* Steps */}
    <section className="py-14 md:py-20 bg-surface">
      <div className="container mx-auto px-6 md:px-10">
        {/* Big blue numbers with each step's icon and timing kept (were 4 cards with icon squares) */}
        <ol className="grid md:grid-cols-2 gap-x-14 border-t border-border max-w-5xl mx-auto">
          {STEPS.map(({ icon: I, title, time, text }, i) => (
            <li key={title} className="py-8 border-b border-border">
              <div className="flex items-center gap-3 mb-4">
                <span className="font-serif font-bold text-primary text-5xl leading-none">
                  <span className="sr-only">Step </span>{i + 1}
                </span>
                <I className="w-6 h-6 text-primary/70" strokeWidth={1.75} aria-hidden="true" />
                <span className="ml-auto text-xs font-bold uppercase tracking-wider text-primary bg-background rounded-full px-3 py-1">{time}</span>
              </div>
              <h2 className="text-xl font-bold text-foreground mb-2">{title}</h2>
              <p className="text-muted-foreground leading-relaxed">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    {/* Prepare + promises */}
    <section className="py-14 md:py-20">
      <div className="container mx-auto px-6 md:px-10">
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-10 items-start">
          <div>
            {/* Label hidden per audit: <Pill icon={ListChecks}>Before the assessment</Pill> */}
            <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight mb-3">What to have ready</h2>
            <p className="text-muted-foreground leading-relaxed mb-7">You don't need everything, but these help us build an accurate plan at the first visit.</p>
            {/* List with hairlines, plain blue icons kept (were boxed cards with icon squares) */}
            <ul className="grid sm:grid-cols-2 gap-x-8 border-t border-border">
              {PREPARE.map(({ icon: I, text }) => (
                <li key={text} className="flex items-center gap-4 py-4 border-b border-border">
                  <I className="w-5 h-5 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className="text-foreground leading-snug">{text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            {/* Mist-blue panel (same style as the approved careers Apply panel); was dark charcoal */}
            <div className="rounded-2xl p-8 bg-accent text-foreground">
              <Sparkles className="w-9 h-9 text-primary mb-5" strokeWidth={1.5} aria-hidden="true" />
              <h3 className="text-xl font-bold mb-5">Our promise to your family</h3>
              <ul className="mb-8 border-t border-primary/15">
                {[
                  "Free consultation and assessment, no obligation",
                  "Clear pricing before care starts",
                  "Background-checked, trained caregivers",
                  "Care plans overseen by registered nurses",
                  "Change hours or services any time",
                  "Office open Mon–Fri, 9 AM – 5 PM",
                ].map(t => (
                  <li key={t} className="flex items-start gap-3 py-3 border-b border-primary/15 text-base text-foreground">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-1" strokeWidth={2.5} aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
              <Link to="/free-consultation" className="el-btn-primary w-full group">
                Book a Free Consultation <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <div className="grid md:grid-cols-2 gap-4">
            <LinkBanner to="/faq" icon={HelpCircle} title="Have more questions?" text="Read our frequently asked questions." />
            <LinkBanner to="/facility-staffing" icon={Building2} title="Staffing a care facility?" text="See how facility staffing works." />
          </div>
        </div>
      </div>
    </section>

    <CtaBlock tel={tel} phone={phone} title="Ready to take the first step?" text="Talk to a care coordinator today. We'll answer your questions and arrange a free in-home assessment." />
  </>
);

/* ════════════════════════════════════════════
   /faq
   ════════════════════════════════════════════ */

const Faq = ({ tel, phone }: { tel: string; phone: string }) => {
  const [open, setOpen] = useState<string | null>(`${FAQ_GROUPS[0].id}-0`);

  return (
    <>
      <PageHero trail={[{ label: "Home", to: "/" }, { label: "Resources", to: "/resources" }, { label: "FAQ" }]} pill="FAQ" pillIcon={HelpCircle}>
        <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
          Frequently asked{" "}<br />questions
        </h1>
        <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-[600px]">
          Answers to the questions families ask us most. Can't find yours? Call us Monday to Friday, 9 AM – 5 PM, at{" "}
          <a href={`tel:+1${tel}`} className="font-semibold text-foreground underline underline-offset-4">{phone}</a>.
        </p>
      </PageHero>

      <section className="py-12 md:py-16 bg-surface">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[260px_1fr] gap-8 lg:gap-10 items-start max-w-6xl mx-auto">
            {/* Topic list */}
            {/* Topic list: plain list with hairlines (same as the blog category filter); was a white box */}
            <nav aria-label="FAQ topics" className="lg:sticky lg:top-32">
              <p className="text-sm font-bold text-foreground mb-2">Topics</p>
              <ul className="flex lg:flex-col gap-x-5 overflow-x-auto lg:overflow-visible border-t border-border" style={{ scrollbarWidth: "none" }}>
                {FAQ_GROUPS.map(g => (
                  <li key={g.id} className="shrink-0 lg:border-b border-border">
                    <a href={`#${g.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm font-medium text-foreground transition-colors whitespace-nowrap hover:text-primary">
                      {g.title} <span className="text-xs text-muted-foreground tabular-nums">{g.items.length}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="space-y-12 min-w-0">
              {FAQ_GROUPS.map(g => (
                <section key={g.id} id={g.id} className="scroll-mt-32">
                  <h2 className="text-2xl font-bold text-foreground mb-4">{g.title}</h2>
                  <div className="border-t border-border">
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

      <CtaBlock tel={tel} phone={phone} title="Didn't find your answer?" text="Call, message or request a free consultation. A care coordinator will help with your specific situation." />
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

const ChecklistCard = ({ c }: { c: Checklist }) => {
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
    // One joined card per checklist: mist-blue header (same style as the approved panels; was a dark
    // block inside a 28px card), plain blue icon, blue progress bar.
    <article id={c.id} className="scroll-mt-32 bg-background rounded-2xl border border-border overflow-hidden">
      <div className="px-6 md:px-9 py-7 bg-accent text-foreground">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <Icon className="w-10 h-10 text-primary shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <div className="flex-1">
            <h2 className="text-xl md:text-2xl font-bold">{c.title}</h2>
            <p className="text-muted-foreground text-sm mt-1 leading-relaxed">{c.intro}</p>
          </div>
        </div>
        {/* Progress */}
        <div className="mt-6 flex items-center gap-4" data-print-hide>
          <div className="flex-1 h-2 rounded-full overflow-hidden bg-background">
            <div className="h-full rounded-full transition-all duration-500 bg-primary" style={{ width: `${(ticks.length / total) * 100}%` }} />
          </div>
          <span className="text-sm font-semibold whitespace-nowrap">{ticks.length} of {total} done</span>
        </div>
      </div>

      <div className="p-5 md:p-8 grid md:grid-cols-2 gap-x-10 gap-y-7">
        {c.groups.map(g => (
          <div key={g.heading}>
            <h3 className="text-sm font-bold text-muted-foreground mb-3">{g.heading}</h3>
            <ul className="space-y-1.5">
              {g.items.map(item => {
                const checked = ticks.includes(item);
                return (
                  <li key={item}>
                    <label className={`flex items-start gap-3 rounded-xl px-3 py-2.5 cursor-pointer transition-colors ${checked ? "bg-accent/50" : ""}`}>
                      <input type="checkbox" checked={checked} onChange={() => toggle(item)}
                        className="mt-0.5 h-5 w-5 shrink-0 rounded border-border accent-[hsl(var(--primary))] cursor-pointer" />
                      <span className={`leading-snug ${checked ? "text-muted-foreground line-through" : "text-foreground/85"}`}>{item}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="px-5 md:px-8 pb-6 flex flex-wrap items-center gap-3" data-print-hide>
        <button type="button" onClick={() => printChecklist(c.id)} className="el-btn-primary h-11">
          <Printer className="h-4 w-4" /> Print checklist
        </button>
        {ticks.length > 0 && (
          <button type="button" onClick={() => { setTicks([]); saveTicks(c.id, []); }} className="el-btn-outline h-11">
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
        )}
        {c.related && (
          <Link to={c.related.to} className="group inline-flex items-center gap-1.5 text-sm font-bold text-primary ml-auto">
            {c.related.label} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
    </article>
  );
};

const Guides = ({ tel, phone }: { tel: string; phone: string }) => (
  <>
    <PageHero trail={[{ label: "Home", to: "/" }, { label: "Resources", to: "/resources" }, { label: "Family Guides" }]} pill="Free checklists" pillIcon={ListChecks}>
      <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
        Family guides{" "}<br />&amp; checklists
      </h1>
      <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-8 max-w-[600px]">
        Practical checklists for families caring for an older parent or loved one. Tick items off as you go,
        or print a checklist to keep on the fridge.
      </p>
      <div className="flex flex-wrap gap-2">
        {CHECKLISTS.map(c => (
          <a key={c.id} href={`#${c.id}`} className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-foreground bg-background border border-border transition-colors hover:border-primary hover:text-primary">
            <c.icon className="h-4 w-4 text-primary" /> {c.title}
          </a>
        ))}
      </div>
    </PageHero>

    <section className="py-12 md:py-16 bg-surface">
      <div className="container mx-auto px-6 md:px-10 max-w-5xl space-y-5">
        {CHECKLISTS.map(c => (
          <AnimatedSection key={c.id}><ChecklistCard c={c} /></AnimatedSection>
        ))}
        <p className="text-xs text-muted-foreground text-center leading-relaxed max-w-2xl mx-auto pt-3">
          These checklists are general information, not medical advice. Always follow the guidance of your loved one's
          doctors and care team, and call 911 in an emergency.
        </p>
      </div>
    </section>

    <CtaBlock tel={tel} phone={phone} title="Want a professional opinion?" text="A free in-home assessment covers safety, daily needs and the right level of care, with no obligation." />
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
