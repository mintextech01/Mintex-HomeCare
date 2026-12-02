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
import {
  COUNTIES, AREA_REGION_LABEL, countyBySlug, townBySlug, townPageFor, type AreaRegion, type CountyArea, type TownArea,
} from "@/data/areas";
import { SERVICE_INDEX, SERVICE_GROUP_LABEL, type ServiceGroup } from "@/data/serviceIndex";
import {
  ArrowRight, Phone, MessageCircle, MapPin, Search, ShieldCheck, Clock, Award, Building2, Landmark,
  ChevronRight, ChevronDown, Navigation, HeartPulse, UserCheck, Home, X,
  CheckCircle2,
} from "lucide-react";
import React from "react";

// /areas-we-serve (hub with town search) and /areas-we-serve/{county}-county share this chunk.

const PROMISES = [
  { icon: ShieldCheck, title: "Licensed & insured", text: "A New Jersey licensed agency, bonded and insured." },
  { icon: UserCheck,   title: "Screened caregivers", text: "Background-checked, trained and supervised by our nurses." },
  { icon: HeartPulse,  title: "Personalized plans", text: "Care built around your loved one's needs and routines." },
  { icon: Clock,       title: "Office hours",       text: "Call us Monday to Friday, 9 AM – 5 PM." },
];

/* ════════════════════════════════════════════
   SHARED PIECES
   ════════════════════════════════════════════ */

const Pill = ({ icon: Icon, children }: { icon: typeof MapPin; children: ReactNode }) => (
  <div className="el-eyebrow mb-3">
    <Icon className="w-3.5 h-3.5 text-primary" />
    {children}
  </div>
);

/**
 * Section labels below the page top are hidden per the design audit (they repeated on every
 * section). The label text stays at each call site so nothing is deleted; return
 * <div className="el-eyebrow mb-3">{children}</div> here to bring them all back.
 */
 
const Eyebrow = (_props: { children: ReactNode; onSurface?: boolean }) => null;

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

const HeroCtas = ({ tel, phone }: { tel: string; phone: string }) => (
  <div className="flex flex-wrap gap-3">
    <Link to="/free-consultation" className="el-btn-primary group">
      Free Consultation <ArrowRight className="h-4 w-4 transition-transform" />
    </Link>
    <a href={`tel:+1${tel}`} className="el-btn-soft">
      <Phone className="h-4 w-4" /> Call {phone}
    </a>
  </div>
);

const TrustRow = () => (
  <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
    {[
      { icon: ShieldCheck, label: "NJ State Licensed" },
      { icon: Award,       label: "Bonded & Insured" },
      { icon: Clock,       label: "Office: Mon–Fri, 9–5" },
    ].map(({ icon: I, label }) => (
      <div key={label} className="flex items-center gap-2 text-sm font-semibold text-foreground/80"><I className="w-4 h-4 text-primary" /><span>{label}</span></div>
    ))}
  </div>
);

/** Ink info card shown on the right of county / town heroes. */
const PlaceCard = ({ name, facts, cta }: {
  name: string;
  facts: { icon: typeof MapPin; k: string; v: string }[];
  cta: { href: string; label: string };
}) => (
  <div className="rounded-2xl p-7 sm:p-9 bg-foreground text-background">
    <div className="flex items-center gap-4 mb-7">
      <MapPin className="w-10 h-10 shrink-0" strokeWidth={1.5} aria-hidden="true" />
      <div>
        <p className="text-sm text-background/60 font-semibold">MintexCare serves</p>
        <p className="text-2xl font-bold leading-tight">{name}</p>
      </div>
    </div>
    <dl className="grid grid-cols-2 gap-3 mb-6">
      {facts.map(({ icon: I, k, v }) => (
        <div key={k} className="rounded-lg p-4 bg-background/10">
          <I className="w-4 h-4 text-background/70 mb-2" />
          <dt className="text-sm text-background/60">{k}</dt>
          <dd className="font-bold leading-snug">{v}</dd>
        </div>
      ))}
    </dl>
    <a href={cta.href} className="el-btn bg-accent text-accent-foreground w-full">
      {cta.label} <ArrowRight className="h-4 w-4" />
    </a>
  </div>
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

/** Left-aligned section heading with optional intro beside it on wide screens. */
const SectionHeading = ({ title, intro }: { title: ReactNode; intro?: ReactNode }) => (
  <div className={`grid ${intro ? "lg:grid-cols-2" : ""} gap-3 lg:gap-14 items-end mb-8 md:mb-10`}>
    <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">{title}</h2>
    {intro && <p className="text-muted-foreground text-lg leading-relaxed lg:pb-1">{intro}</p>}
  </div>
);

/** Grid wrapper for county / town list items (hairline above, items have a hairline below). */
const listGrid = "grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 border-t border-border";

/** County item used on the hub and in "nearby counties" — a list row with a plain pin icon (was a card). */
 
const CountyCard = ({ c }: { c: CountyArea; i?: number; onSurface?: boolean }) => (
  <Link to={`/areas-we-serve/${c.slug}`}
    className="group h-full flex flex-col py-6 border-b border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm">
    <div className="flex items-center justify-between gap-3 mb-3">
      <MapPin className="w-6 h-6 text-primary" strokeWidth={1.75} aria-hidden="true" />
      <span className="text-sm font-semibold text-muted-foreground text-right leading-tight">Seat: {c.seat}</span>
    </div>
    <h3 className="text-lg font-bold text-foreground mb-1 group-hover:text-primary transition-colors">{c.name} County</h3>
    <p className="text-sm text-muted-foreground leading-relaxed flex-1">{c.towns.slice(0, 4).join(", ")} and more</p>
    <span className="inline-flex items-center gap-1.5 text-base font-bold text-primary mt-3">
      Home care in {c.name} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
    </span>
  </Link>
);

/** "Why MintexCare" list used on county and town pages — hairline rows, plain icons. */
const PromiseList = () => (
  <ul className="border-t border-border">
    {PROMISES.map(({ icon: I, title, text }) => (
      <li key={title} className="flex gap-4 py-4 border-b border-border">
        <I className="w-6 h-6 text-primary shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
        <div>
          <p className="font-bold text-foreground">{title}</p>
          <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
        </div>
      </li>
    ))}
  </ul>
);

/* ════════════════════════════════════════════
   /areas-we-serve
   ════════════════════════════════════════════ */

// Search entries; towns with their own page link there, the rest link to their county.
const ALL_TOWNS = COUNTIES.flatMap(c => [
  { town: `${c.name} County`, county: c, to: `/areas-we-serve/${c.slug}` },
  ...c.towns.map(town => {
    const page = townPageFor(town);
    return { town, county: c, to: `/areas-we-serve/${page ? page.slug : c.slug}` };
  }),
]);

const Hub = ({ tel, phone }: { tel: string; phone: string }) => {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const matches = useMemo(
    () => (q.length < 2 ? [] : ALL_TOWNS.filter(t => t.town.toLowerCase().includes(q)).slice(0, 8)),
    [q],
  );
  const regions: AreaRegion[] = ["central", "north", "shore"];

  return (
    <>
      <section className="pt-32 md:pt-40 pb-12 md:pb-14">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[1.1fr_1fr] 2xl:grid-cols-[minmax(0,680px)_minmax(0,1fr)] gap-12 xl:gap-16 items-center">
            <AnimatedSection>
              <Breadcrumb trail={[{ label: "Home", to: "/" }, { label: "Areas We Serve" }]} />
              <Pill icon={MapPin}>Areas we serve</Pill>
              <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
                Home care across{" "}<br />12 New Jersey counties
              </h1>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-8 max-w-[560px]">
                From our office in Edison, MintexCare provides in-home care, skilled nursing and facility staffing
                across Central and North New Jersey and the Jersey Shore. Find your town below.
              </p>
              <HeroCtas tel={tel} phone={phone} />
            </AnimatedSection>

            {/* Town finder */}
            <AnimatedSection delay={0.1} className="relative max-w-[520px] 2xl:max-w-none w-full mx-auto lg:mx-0 lg:justify-self-end">
              <div className="rounded-2xl p-7 sm:p-9 bg-foreground text-background">
                <Navigation className="w-9 h-9 mb-5" strokeWidth={1.5} aria-hidden="true" />
                <h2 className="text-2xl font-bold mb-2">Is my town covered?</h2>
                <p className="text-background/70 text-sm mb-6">Type your town or county to see the page for your area.</p>
                <label htmlFor="town-search" className="sr-only">Search for your town or county</label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <input id="town-search" type="search" autoComplete="off" value={query} onChange={e => setQuery(e.target.value)}
                    placeholder="e.g. Woodbridge, Toms River…"
                    className="w-full h-14 rounded-2xl pl-12 pr-11 bg-background text-foreground placeholder:text-muted-foreground outline-none focus:ring-4 focus:ring-accent/60 [&::-webkit-search-cancel-button]:appearance-none" />
                  {query && (
                    <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-muted-foreground">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div aria-live="polite" className="mt-3 min-h-[3rem]">
                  {q.length >= 2 && matches.length > 0 && (
                    <ul className="rounded-2xl overflow-hidden shadow-xl bg-background text-foreground">
                      {matches.map(({ town, county, to }) => (
                        <li key={`${county.slug}-${town}`}>
                          <Link to={to} className="flex items-center justify-between gap-3 px-4 py-3 text-sm transition-colors">
                            <span className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-primary" /> {town}</span>
                            <span className="text-xs text-muted-foreground">
                              {town === `${county.name} County` ? "County page" : `${county.name} County`} <ChevronRight className="inline h-3.5 w-3.5" />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  {q.length >= 2 && matches.length === 0 && (
                    <p className="text-sm text-background/90 rounded-2xl px-4 py-3 bg-background/10">
                      We didn't find "{query.trim()}" on our list, but we may still be able to help.{" "}
                      <a href={`tel:+1${tel}`} className="font-bold underline">Call {phone}</a>.
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3 text-sm text-background/75">
                  <span className="flex items-center gap-1.5"><Landmark className="h-4 w-4" /> 12 counties</span>
                  <span className="flex items-center gap-1.5"><Building2 className="h-4 w-4" /> Office in Edison</span>
                  <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> Mon–Fri, 9–5</span>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* COUNTIES BY REGION */}
      <section className="py-14 md:py-20 bg-surface">
        <div className="container mx-auto px-6 md:px-10">
          <Eyebrow onSurface>Our counties</Eyebrow>
          <SectionHeading title="Choose your county" intro="See the towns we serve and the care available near you" />
          {regions.map(region => (
            <div key={region} className="mb-12 last:mb-0">
              <h3 className="text-sm font-bold uppercase tracking-wider text-primary mb-1">{AREA_REGION_LABEL[region]}</h3>
              <ul className={listGrid}>
                {COUNTIES.filter(c => c.region === region).map(c => <li key={c.slug}><CountyCard c={c} /></li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* WHY */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-6 md:px-10">
          <Eyebrow>Wherever you are</Eyebrow>
          <SectionHeading title="The same standard of care in every county" />
          {/* Plain list with hairlines and plain icons (were cards with icon squares) */}
          <ul className={listGrid}>
            {PROMISES.map(({ icon: I, title, text }) => (
              <li key={title} className="py-7 border-b border-border">
                <I className="w-7 h-7 text-primary mb-4" strokeWidth={1.75} aria-hidden="true" />
                <p className="font-bold text-foreground text-lg mb-1">{title}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBlock tel={tel} phone={phone}
        title="Not sure if we cover your area?"
        text="Call or message us. If your town isn't listed, we'll tell you honestly whether we can help or point you to someone who can." />
    </>
  );
};

/* ════════════════════════════════════════════
   /areas-we-serve/{county}-county
   ════════════════════════════════════════════ */

/** All 10 services as a two-column linked list, plus the facility staffing note. */
const ServicesInArea = ({ place }: { place: string }) => (
  <section className="py-14 md:py-20">
    <div className="container mx-auto px-6 md:px-10">
      <Eyebrow>Care available</Eyebrow>
      <SectionHeading title={<>Our services in {place}</>} intro={<>Every MintexCare service is available to families in {place}</>} />
      {/* Two plain lists with hairlines and plain icons (were two big cards of boxed rows with icon squares) */}
      <div className="grid lg:grid-cols-2 gap-x-14 gap-y-10">
        {(["in-home", "clinical"] as ServiceGroup[]).map(group => (
          <div key={group}>
            <p className="text-sm font-bold uppercase tracking-wider text-primary mb-1">{SERVICE_GROUP_LABEL[group]}</p>
            <ul className="border-t border-border">
              {SERVICE_INDEX.filter(s => s.group === group).map(s => {
                const SIcon = s.icon;
                return (
                  <li key={s.slug} className="border-b border-border">
                    <Link to={`/services/${s.slug}`} className="group flex items-center gap-4 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm">
                      <SIcon className="w-6 h-6 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-foreground group-hover:text-primary transition-colors">{s.name}</p>
                        <p className="text-sm text-muted-foreground leading-snug">{s.short}</p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-primary/50 group-hover:text-primary group-hover:translate-x-0.5 transition shrink-0" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      {/* Facility staffing note — bordered row with a plain icon (was a dark card) */}
      <Link to="/facility-staffing" className="group mt-10 flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-border bg-background p-6 md:px-8 hover:border-primary transition-colors">
        <Building2 className="w-8 h-8 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <div className="flex-1">
          <p className="font-bold text-foreground group-hover:text-primary transition-colors">Run a care facility in {place}?</p>
          <p className="text-sm text-muted-foreground">We also provide HHAs, CNAs, LPNs and RNs to nursing homes, assisted living and rehab facilities.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-base font-bold text-primary">Facility staffing <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
      </Link>
    </div>
  </section>
);

/** FAQ accordion; answers stay in the HTML when closed so search engines can read them. */
const AreaFaqList = ({ faqs }: { faqs: { q: string; a: string }[] }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  return (
    <div className="border-t border-border">
      {faqs.map((f, i) => {
        const open = openFaq === i;
        return (
          <div key={f.q} className="border-b border-border">
            <button type="button" onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open} aria-controls={`afaq-${i}`}
              className="w-full flex items-center gap-4 text-left py-5 group">
              <span className={`flex-1 font-semibold leading-snug transition-colors ${open ? "text-primary" : "text-foreground group-hover:text-primary"}`}>{f.q}</span>
              <ChevronDown className={`h-5 w-5 shrink-0 text-primary transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
            </button>
            <div id={`afaq-${i}`} className="grid transition-all duration-300 ease-out" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
              <div className="overflow-hidden">
                <p className="text-muted-foreground leading-relaxed pb-6 pr-9">{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const County = ({ c, tel, phone }: { c: CountyArea; tel: string; phone: string }) => {
  const neighbors = c.neighbors.map(countyBySlug).filter((n): n is CountyArea => !!n);

  return (
    <>
      <section className="pt-32 md:pt-40 pb-12 md:pb-14">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[1.1fr_1fr] 2xl:grid-cols-[minmax(0,680px)_minmax(0,1fr)] gap-12 xl:gap-16 items-center">
            <AnimatedSection>
              <Breadcrumb trail={[{ label: "Home", to: "/" }, { label: "Areas We Serve", to: "/areas-we-serve" }, { label: `${c.name} County` }]} />
              <Pill icon={MapPin}>{AREA_REGION_LABEL[c.region]}</Pill>
              <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
                Home care in{" "}<br />{c.name} County, NJ
              </h1>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-8 max-w-[580px]">{c.intro}</p>
              <div className="mb-9"><HeroCtas tel={tel} phone={phone} /></div>
              <TrustRow />
            </AnimatedSection>

            {/* County card */}
            <AnimatedSection delay={0.1} className="relative max-w-[500px] 2xl:max-w-none w-full mx-auto lg:mx-0 lg:justify-self-end">
              <PlaceCard
                name={`${c.name} County`}
                facts={[
                  { icon: Landmark, k: "County seat", v: c.seat },
                  { icon: Home,     k: "Towns listed", v: `${c.towns.length}+` },
                  { icon: Building2, k: "Our office", v: "Edison, NJ" },
                  { icon: Clock,    k: "Office hours", v: "Mon–Fri, 9–5" },
                ]}
                cta={{ href: "#towns", label: "See towns we serve" }}
              />
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* TOWNS */}
      <section id="towns" className="py-12 md:py-16 bg-surface scroll-mt-24">
        <div className="container mx-auto px-6 md:px-10">
          <Eyebrow onSurface>Towns we serve</Eyebrow>
          <SectionHeading title={<>Communities in {c.name} County</>} />
          <div>
            {/* A town directory in columns with hairlines (was a cloud of rounded chips) */}
            <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-8 border-t border-border">
              {c.towns.map(t => {
                // Towns with their own page are blue links with an arrow; the rest are plain text.
                const page = townPageFor(t);
                return page ? (
                  <li key={t} className="border-b border-border">
                    <Link to={`/areas-we-serve/${page.slug}`} className="group flex items-center gap-2 py-3 text-base font-bold text-primary hover:underline underline-offset-4">
                      <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" /> {t} <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                ) : (
                  <li key={t} className="flex items-center gap-2 py-3 border-b border-border text-base text-foreground">
                    <MapPin className="h-4 w-4 shrink-0 text-primary/60" aria-hidden="true" /> {t}
                  </li>
                );
              })}
            </ul>
            <p className="text-sm text-muted-foreground mt-6">
              Don't see your town? We serve all of {c.name} County.{" "}
              <a href={`tel:+1${tel}`} className="text-foreground font-semibold underline underline-offset-4 hover:text-primary">Call {phone}</a> to confirm.
            </p>
          </div>
        </div>
      </section>

      <ServicesInArea place={`${c.name} County`} />

      {/* WHY + FAQ */}
      <section className="py-14 md:py-20 bg-surface">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[1fr_1.3fr] gap-10 xl:gap-14 items-start">
            <AnimatedSection>
              <Eyebrow onSurface>Why MintexCare</Eyebrow>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight mb-8">
                Care {c.name} County families trust
              </h2>
              <PromiseList />
            </AnimatedSection>

            <AnimatedSection delay={0.1}>
              <Eyebrow onSurface>FAQ</Eyebrow>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-8 leading-tight">Home care in {c.name} County</h2>
              <AreaFaqList key={c.slug} faqs={countyFaqs(c)} />
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* NEARBY COUNTIES */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <Eyebrow>Nearby</Eyebrow>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">Neighboring counties we serve</h2>
            </div>
            <Link to="/areas-we-serve" className="el-link group self-start md:self-auto">
              All 12 counties <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <ul className={listGrid}>
            {neighbors.map(n => <li key={n.slug}><CountyCard c={n} /></li>)}
          </ul>
        </div>
      </section>

      <CtaBlock tel={tel} phone={phone}
        title={`Arrange home care in ${c.name} County`}
        text="A care coordinator will answer your questions and set up a free in-home assessment, with no obligation." />
    </>
  );
};

/* ════════════════════════════════════════════
   /areas-we-serve/{town}-nj  (Phase 2 town pages)
   ════════════════════════════════════════════ */

const townFaqs = (t: TownArea) => [
  t.faq,
  {
    q: `How quickly can home care start in ${t.name}?`,
    a: `After a free phone consultation we arrange an in-home assessment in ${t.name}. In many cases care can begin within a few days, and sooner when it's urgent, such as a hospital discharge.`,
  },
  {
    q: `What kinds of care do you provide in ${t.name}?`,
    a: `Everything from companionship and help around the house to personal care, live-in and 24-hour care, respite care, and skilled nursing from licensed RNs and LPNs, all at home in ${t.name}.`,
  },
  {
    q: "Can I meet the caregiver before care starts?",
    a: "We match caregivers to each client's needs and personality and are happy to introduce them before or at the first visit. If it isn't the right fit, tell us and we'll make a change.",
  },
];

const Town = ({ t, tel, phone }: { t: TownArea; tel: string; phone: string }) => {
  const county = countyBySlug(t.countySlug)!;
  const nearby = t.nearby.map(townBySlug).filter((n): n is TownArea => !!n);
  const isOfficeTown = t.slug === "edison-nj";

  return (
    <>
      <section className="pt-32 md:pt-40 pb-12 md:pb-14">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[1.1fr_1fr] 2xl:grid-cols-[minmax(0,680px)_minmax(0,1fr)] gap-12 xl:gap-16 items-center">
            <AnimatedSection>
              <Breadcrumb trail={[
                { label: "Home", to: "/" },
                { label: "Areas We Serve", to: "/areas-we-serve" },
                { label: `${county.name} County`, to: `/areas-we-serve/${county.slug}` },
                { label: t.name },
              ]} />
              <Pill icon={MapPin}>{county.name} County · {t.kind}</Pill>
              <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
                Home care in{" "}<br />{t.name}, NJ
              </h1>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-8 max-w-[580px]">{t.intro}</p>
              <div className="mb-9"><HeroCtas tel={tel} phone={phone} /></div>
              <TrustRow />
            </AnimatedSection>

            {/* Town card */}
            <AnimatedSection delay={0.1} className="relative max-w-[500px] 2xl:max-w-none w-full mx-auto lg:mx-0 lg:justify-self-end">
              <PlaceCard
                name={`${t.name}, NJ`}
                facts={[
                  { icon: Landmark,  k: "County",       v: county.name },
                  { icon: Home,      k: t.zips.length > 1 ? "ZIP codes" : "ZIP code", v: t.zips.length > 3 ? `${t.zips.slice(0, 3).join(", ")}…` : t.zips.join(", ") },
                  { icon: Building2, k: "Our office",   v: isOfficeTown ? "Right here in Edison" : "Edison, NJ" },
                  { icon: Clock,     k: "Office hours", v: "Mon–Fri, 9–5" },
                ]}
                cta={{ href: "#local-area", label: `Areas we cover in ${t.name}` }}
              />
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* LOCAL NOTES */}
      <section className="pb-12 md:pb-14">
        <div className="container mx-auto px-6 md:px-10">
          {/* Open columns between hairlines (were 3 cards) */}
          <ul className="grid md:grid-cols-3 border-y border-border">
            {t.notes.map((n, i) => (
              <li key={n.title} className={`py-7 md:px-8 ${i === 0 ? "md:pl-0" : "border-t md:border-t-0 md:border-l border-border"} ${i === t.notes.length - 1 ? "md:pr-0" : ""}`}>
                <CheckCircle2 className="w-7 h-7 text-primary mb-4" strokeWidth={1.75} aria-hidden="true" />
                <p className="font-bold text-foreground text-lg leading-snug">{n.title}</p>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{n.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* SECTIONS + ZIPS */}
      <section id="local-area" className="py-12 md:py-16 bg-surface scroll-mt-24">
        <div className="container mx-auto px-6 md:px-10">
          <Eyebrow onSurface>Where we help</Eyebrow>
          <SectionHeading title={<>Home care across {t.name}</>} />
          <div>
            {/* Neighbourhood directory in columns with hairlines (was rounded chips) */}
            <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-8 border-t border-border">
              {t.sections.map(s => (
                <li key={s} className="flex items-center gap-2 py-3 border-b border-border text-base text-foreground">
                  <MapPin className="h-4 w-4 shrink-0 text-primary/60" aria-hidden="true" /> {s}
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground mt-6">
              ZIP {t.zips.length > 1 ? "codes" : "code"}: <span className="font-semibold text-foreground">{t.zips.join(", ")}</span>
              {" · "}Part of <Link to={`/areas-we-serve/${county.slug}`} className="text-foreground font-semibold underline underline-offset-4 hover:text-primary">{county.name} County</Link>
            </p>
          </div>
        </div>
      </section>

      <ServicesInArea place={t.name} />

      {/* WHY + FAQ */}
      <section className="py-14 md:py-20 bg-surface">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[1fr_1.3fr] gap-10 xl:gap-14 items-start">
            <AnimatedSection>
              <Eyebrow onSurface>Why MintexCare</Eyebrow>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight mb-8">
                Care {t.name} families trust
              </h2>
              <PromiseList />
            </AnimatedSection>
            <AnimatedSection delay={0.1}>
              <Eyebrow onSurface>FAQ</Eyebrow>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-8 leading-tight">Home care in {t.name}</h2>
              <AreaFaqList key={t.slug} faqs={townFaqs(t)} />
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* NEARBY TOWNS */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <Eyebrow>Nearby</Eyebrow>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">Nearby towns we serve</h2>
            </div>
            <Link to={`/areas-we-serve/${county.slug}`} className="el-link group self-start md:self-auto">
              All of {county.name} County <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          {/* List rows with a plain pin icon (were cards with icon squares) */}
          <ul className={listGrid}>
            {nearby.map(n => (
              <li key={n.slug}>
                <Link to={`/areas-we-serve/${n.slug}`}
                  className="group h-full flex flex-col py-6 border-b border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm">
                  <MapPin className="w-6 h-6 text-primary mb-3" strokeWidth={1.75} aria-hidden="true" />
                  <h3 className="text-lg font-bold text-foreground mb-1 group-hover:text-primary transition-colors">{n.name}, NJ</h3>
                  <p className="text-sm text-muted-foreground flex-1">{n.kind} · ZIP {n.zips[0]}</p>
                  <span className="inline-flex items-center gap-1.5 text-base font-bold text-primary mt-3">
                    Home care in {n.name} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBlock tel={tel} phone={phone}
        title={`Arrange home care in ${t.name}`}
        text="A care coordinator will answer your questions and set up a free in-home assessment, with no obligation." />
    </>
  );
};

const countyFaqs = (c: CountyArea) => [
  {
    q: `Which towns in ${c.name} County do you serve?`,
    a: `We serve all of ${c.name} County, including ${c.towns.slice(0, -1).join(", ")} and ${c.towns[c.towns.length - 1]}. If you don't see your town, call us and we'll confirm.`,
  },
  {
    q: `How quickly can home care start in ${c.name} County?`,
    a: "After a free phone consultation we arrange an in-home assessment. In many cases care can begin within a few days, and sooner when it's urgent, such as a hospital discharge.",
  },
  {
    q: `Do you provide skilled nursing at home in ${c.name} County?`,
    a: `Yes. Our licensed RNs and LPNs provide skilled nursing, wound care, IV therapy and medication management at home in ${c.name} County, following your physician's orders.`,
  },
  {
    q: "Can I meet the caregiver before care starts?",
    a: "We match caregivers to each client's needs and personality and are happy to introduce them before or at the first visit. If it isn't the right fit, tell us and we'll make a change.",
  },
];

/* ════════════════════════════════════════════
   PAGE
   ════════════════════════════════════════════ */

const AREA_SCHEMA_ID = "area-schema";

const Areas = () => {
  const { pathname } = useLocation();
  const { contactInfo } = useAdmin();
  const tel = contactInfo.phone.replace(/[^\d+]/g, "");
  const phone = contactInfo.phone;
  const slug = pathname.split("/")[2] ?? "";
  const county = countyBySlug(slug);
  const town = townBySlug(slug);

  // County and town pages: a Service limited to that area + their FAQ (replaces the prerendered copy).
  useEffect(() => {
    document.getElementById(AREA_SCHEMA_ID)?.remove();
    const area = county
      ? { slug: county.slug, name: `${county.name} County, NJ`, type: "AdministrativeArea", faqs: countyFaqs(county) }
      : town
        ? { slug: town.slug, name: `${town.name}, NJ`, type: "City", faqs: townFaqs(town) }
        : null;
    if (!area) return;
    const url = `https://mintexcare.com/areas-we-serve/${area.slug}`;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = AREA_SCHEMA_ID;
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Service",
          "@id": `${url}#service`,
          "name": `Home Care in ${area.name}`,
          "serviceType": "In-home care and skilled nursing",
          "url": url,
          "provider": { "@id": "https://mintexcare.com/#organization" },
          "areaServed": { "@type": area.type, "name": area.name },
        },
        {
          "@type": "FAQPage",
          "@id": `${url}#faq`,
          "mainEntity": area.faqs.map(f => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })),
        },
      ],
    });
    document.head.appendChild(script);
    return () => { document.getElementById(AREA_SCHEMA_ID)?.remove(); };
  }, [county, town]);

  return (
    <>
      <Header />
      <main className="theme-el overflow-x-clip">
        {county ? <County c={county} tel={tel} phone={phone} />
          : town ? <Town t={town} tel={tel} phone={phone} />
          : <Hub tel={tel} phone={phone} />}
      </main>
      <Footer />
      <ScrollToTop />
      <WhatsAppButton />
      <AccessibilityButton />
    </>
  );
};

export default Areas;
