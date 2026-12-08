import { WHATSAPP_URL } from "@/config/contact";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { useAdmin } from "@/contexts/AdminContext";
import {
  COUNTIES, AREA_REGION_LABEL, countyBySlug, townBySlug, townPageFor, type AreaRegion, type CountyArea, type TownArea,
} from "@/data/areas";
import { SERVICE_INDEX, SERVICE_GROUP_LABEL, SERVICE_GROUPS } from "@/data/serviceIndex";
import {
  ArrowRight, MessageCircle, MapPin, Search, ShieldCheck, Clock, Award, Building2, Landmark,
  ChevronRight, ChevronDown, Navigation, HeartPulse, UserCheck, Home, X, Check,
} from "lucide-react";
import {
  Badge, TwoTone, SectionHead, PillLink, CallPill, Crumbs, CtaPanel,
  CARD, CARD_HOVER, ICON_CIRCLE, DIVIDE, LINE, TEXT_INK, TEXT_MUTED, HERO_BG, PHOTO_SHADOW,
} from "@/components/site/ui";

// /areas-we-serve (hub with town search), /areas-we-serve/{county}-county and the town pages
// share this chunk. Homepage design language (shared pieces from components/site/ui): badge +
// two-tone headings, white cards with thin borders, mist icon circles, pill buttons, mist-blue CTA
// panel. No grey bands, no scroll animations. Wording unchanged.

const PROMISES = [
  { icon: ShieldCheck, title: "Licensed & insured", text: "A New Jersey licensed agency, bonded and insured." },
  { icon: UserCheck,   title: "Screened caregivers", text: "Background-checked, trained and supervised by our nurses." },
  { icon: HeartPulse,  title: "Personalized plans", text: "Care built around your loved one's needs and routines." },
  { icon: Clock,       title: "Office hours",       text: "Call us Monday to Friday, 9 AM – 5 PM." },
];

/* ════════════════════════════════════════════
   SHARED PIECES
   ════════════════════════════════════════════ */

const HERO_SECTION = `pt-32 md:pt-40 pb-8 md:pb-10 ${HERO_BG}`;
const HERO_GRID = "grid lg:grid-cols-[1.1fr_1fr] gap-10 xl:gap-14 items-center";
const SECTION = "py-12 md:py-16";

const HeroCtas = ({ tel, phone }: { tel: string; phone: string }) => (
  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
    <PillLink to="/free-consultation">Free Consultation</PillLink>
    <CallPill tel={tel}>Call {phone}</CallPill>
  </div>
);

const TrustRow = () => (
  <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
    {[
      { icon: ShieldCheck, label: "NJ State Licensed" },
      { icon: Award,       label: "Bonded & Insured" },
      { icon: Clock,       label: "Office: Mon–Fri, 9–5" },
    ].map(({ icon: I, label }) => (
      <div key={label} className={`flex items-center gap-2 text-sm font-semibold ${TEXT_INK} opacity-85`}><I className="w-4 h-4 text-primary" /><span>{label}</span></div>
    ))}
  </div>
);

/** Info card on the right of county / town heroes: white card, facts in light tiles, pill button. */
const PlaceCard = ({ name, facts, cta }: {
  name: string;
  facts: { icon: typeof MapPin; k: string; v: string }[];
  cta: { href: string; label: string };
}) => (
  <div className={`rounded-3xl p-6 sm:p-8 ${CARD} ${PHOTO_SHADOW}`}>
    <div className="flex items-center gap-4 mb-6">
      <span className={`${ICON_CIRCLE} h-12 w-12`}><MapPin className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" /></span>
      <div>
        <p className={`text-sm ${TEXT_MUTED} font-semibold`}>MintexCare serves</p>
        <p className={`text-2xl font-bold ${TEXT_INK} leading-tight`}>{name}</p>
      </div>
    </div>
    <dl className="grid grid-cols-2 gap-3 mb-6">
      {facts.map(({ icon: I, k, v }) => (
        <div key={k} className="rounded-2xl p-4 bg-[#F6F9FD] dark:bg-[rgba(255,255,255,0.05)]">
          <I className="w-4 h-4 text-primary mb-2" />
          <dt className={`text-sm ${TEXT_MUTED}`}>{k}</dt>
          <dd className={`font-bold ${TEXT_INK} leading-snug`}>{v}</dd>
        </div>
      ))}
    </dl>
    <a href={cta.href}
      className="group flex items-center justify-between gap-3 min-h-12 rounded-full bg-primary pl-6 pr-2 py-2 text-[15px] font-semibold text-white shadow-lg transition-colors hover:bg-[#173F75]">
      {cta.label}
      <span className="grid place-items-center h-9 w-9 rounded-full bg-[#FFFFFF] text-primary"><ArrowRight className="h-4 w-4" /></span>
    </a>
  </div>
);

/** Closing call-to-action: the shared mist-blue panel. */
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
          className="inline-flex items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">
          <MessageCircle className="h-4 w-4" /> WhatsApp Us</a>}
      />
    </div>
  </section>
);

/** County card used on the hub and in "nearby counties": white card, pin in a mist circle. */
const CountyCard = ({ c }: { c: CountyArea }) => (
  <Link to={`/areas-we-serve/${c.slug}`}
    className={`group h-full flex flex-col rounded-2xl ${CARD} ${CARD_HOVER} p-5 md:p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}>
    <div className="flex items-center justify-between gap-3 mb-4">
      <span className={`${ICON_CIRCLE} h-10 w-10`}><MapPin className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" /></span>
      <span className={`text-xs font-semibold ${TEXT_MUTED} text-right leading-tight`}>Seat: {c.seat}</span>
    </div>
    <h3 className={`text-base md:text-[17px] font-bold ${TEXT_INK} mb-1 group-hover:text-primary transition-colors`}>{c.name} County</h3>
    <p className={`text-sm ${TEXT_MUTED} leading-relaxed flex-1`}>{c.towns.slice(0, 4).join(", ")} and more</p>
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary mt-4">
      Home care in {c.name} <ArrowRight className="h-4 w-4" />
    </span>
  </Link>
);

const cardGrid = "grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5";

/** "Why MintexCare" list used on county and town pages: one white card, icons in mist circles. */
const PromiseList = () => (
  <ul className={`rounded-3xl ${CARD} divide-y ${DIVIDE}`}>
    {PROMISES.map(({ icon: I, title, text }) => (
      <li key={title} className="flex gap-4 px-5 py-4 md:px-6">
        <span className={`${ICON_CIRCLE} h-10 w-10`}><I className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" /></span>
        <div>
          <p className={`font-bold ${TEXT_INK}`}>{title}</p>
          <p className={`text-sm ${TEXT_MUTED} leading-relaxed`}>{text}</p>
        </div>
      </li>
    ))}
  </ul>
);

/** A list of place names (towns / neighbourhoods) in columns inside one white card. */
const PlaceList = ({ children }: { children: ReactNode }) => (
  <ul className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-8 rounded-3xl ${CARD} px-5 md:px-7 py-2`}>
    {children}
  </ul>
);
const PLACE_ROW = `flex items-center gap-2 py-3 border-b ${LINE} text-[15px]`;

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
      <section className={HERO_SECTION}>
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-2 gap-10 xl:gap-12 items-center">
            <div>
              <Crumbs items={[{ label: "Home", to: "/" }, { label: "Areas We Serve" }]} />
              <Badge>Areas we serve</Badge>
              <TwoTone as="h1" size="hero" breakLine light="Home care across" bold="all 21 New Jersey counties" className="mb-5" />
              <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed mb-8 max-w-[560px]`}>
                From our office in Edison, MintexCare provides in-home care, skilled nursing and facility staffing
                across North, Central and South New Jersey and the Shore. Find your town below.
              </p>
              <HeroCtas tel={tel} phone={phone} />
            </div>

            {/* Town finder: white card filling the right half; icon beside the title keeps it compact */}
            <div className="relative w-full max-w-[640px] mx-auto lg:max-w-none lg:mx-0">
              <div className={`rounded-3xl p-6 sm:p-8 md:p-9 ${CARD} ${PHOTO_SHADOW}`}>
                <div className="flex items-start gap-4 mb-6">
                  <span className={`${ICON_CIRCLE} h-12 w-12`}><Navigation className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" /></span>
                  <div>
                    <h2 className={`text-2xl font-bold ${TEXT_INK} mb-1`}>Is my town covered?</h2>
                    <p className={`${TEXT_MUTED} text-[15px]`}>Type your town or county to see the page for your area.</p>
                  </div>
                </div>
                <label htmlFor="town-search" className="sr-only">Search for your town or county</label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary" />
                  <input id="town-search" type="search" autoComplete="off" value={query} onChange={e => setQuery(e.target.value)}
                    placeholder="e.g. Woodbridge, Toms River…"
                    className={`w-full h-14 rounded-full pl-12 pr-11 bg-[#F6F9FD] dark:bg-[rgba(255,255,255,0.05)] border ${LINE} ${TEXT_INK} placeholder:text-muted-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 [&::-webkit-search-cancel-button]:appearance-none`} />
                  {query && (
                    <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-muted-foreground">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div aria-live="polite" className={q.length >= 2 ? "mt-3" : ""}>
                  {q.length >= 2 && matches.length > 0 && (
                    <ul className={`rounded-2xl overflow-hidden ${CARD} divide-y ${DIVIDE}`}>
                      {matches.map(({ town, county, to }) => (
                        <li key={`${county.slug}-${town}`}>
                          <Link to={to} className={`flex items-center justify-between gap-3 px-4 py-3 text-sm ${TEXT_INK} transition-colors hover:text-primary`}>
                            <span className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-primary" /> {town}</span>
                            <span className={`text-xs ${TEXT_MUTED}`}>
                              {town === `${county.name} County` ? "County page" : `${county.name} County`} <ChevronRight className="inline h-3.5 w-3.5" />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  {q.length >= 2 && matches.length === 0 && (
                    <p className={`text-sm ${TEXT_INK} rounded-2xl px-4 py-3 bg-[#F6F9FD] dark:bg-[rgba(255,255,255,0.05)]`}>
                      We didn't find "{query.trim()}" on our list, but we may still be able to help.{" "}
                      <a href={`tel:+1${tel}`} className="font-bold text-primary underline">Call {phone}</a>.
                    </p>
                  )}
                </div>
                <div className={`flex flex-wrap gap-x-5 gap-y-2 mt-5 pt-5 border-t ${LINE} text-sm ${TEXT_MUTED}`}>
                  <span className="flex items-center gap-1.5"><Landmark className="h-4 w-4 text-primary" /> 21 counties</span>
                  <span className="flex items-center gap-1.5"><Building2 className="h-4 w-4 text-primary" /> Office in Edison</span>
                  <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-primary" /> Mon–Fri, 9–5</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COUNTIES BY REGION */}
      <section className="pt-8 pb-12 md:pt-10 md:pb-16">
        <div className="container mx-auto px-6 md:px-10">
          <SectionHead badge="Our counties" light="Choose your" bold="county" intro="See the towns we serve and the care available near you" />
          {regions.map(region => (
            <div key={region} className="mb-10 last:mb-0">
              <h3 className="text-sm font-bold text-primary mb-4">{AREA_REGION_LABEL[region]}</h3>
              <ul className={cardGrid}>
                {COUNTIES.filter(c => c.region === region).map(c => <li key={c.slug}><CountyCard c={c} /></li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* WHY */}
      <section className={SECTION}>
        <div className="container mx-auto px-6 md:px-10">
          <SectionHead light="The same standard of care" bold="in every county" />
          <ul className={cardGrid}>
            {PROMISES.map(({ icon: I, title, text }) => (
              <li key={title} className={`rounded-2xl ${CARD} p-5 md:p-6`}>
                <span className={`${ICON_CIRCLE} h-11 w-11 mb-4`}><I className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" /></span>
                <p className={`font-bold ${TEXT_INK} text-base md:text-[17px] mb-1`}>{title}</p>
                <p className={`text-sm ${TEXT_MUTED} leading-relaxed`}>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBlock tel={tel} phone={phone}
        light="Not sure if we cover"
        bold="your area?"
        text="Call or message us. If your town isn't listed, we'll tell you honestly whether we can help or point you to someone who can." />
    </>
  );
};

/* ════════════════════════════════════════════
   /areas-we-serve/{county}-county
   ════════════════════════════════════════════ */

/** All services, one white card per group, plus the facility staffing note. */
const ServicesInArea = ({ place }: { place: string }) => (
  <section className={SECTION}>
    <div className="container mx-auto px-6 md:px-10">
      <SectionHead badge="Care available" light="Our services in" bold={place} intro={<>Every MintexCare service is available to families in {place}</>} />
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5 items-start">
        {SERVICE_GROUPS.map(group => (
          <div key={group} className={`rounded-3xl ${CARD} overflow-hidden`}>
            <p className={`text-sm font-bold text-primary px-5 md:px-6 pt-5 pb-3`}>{SERVICE_GROUP_LABEL[group]}</p>
            <ul className={`divide-y ${DIVIDE} border-t ${LINE}`}>
              {SERVICE_INDEX.filter(s => s.group === group).map(s => {
                const SIcon = s.icon;
                return (
                  <li key={s.slug}>
                    <Link to={`/services/${s.slug}`} className="group flex items-center gap-4 px-5 md:px-6 py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                      <span className={`${ICON_CIRCLE} h-10 w-10`}><SIcon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" /></span>
                      <div className="flex-1 min-w-0">
                        <p className={`font-bold ${TEXT_INK} text-[15px] group-hover:text-primary transition-colors`}>{s.name}</p>
                        <p className={`text-[13px] ${TEXT_MUTED} leading-snug`}>{s.short}</p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-primary/50 group-hover:text-primary transition-colors shrink-0" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      {/* Facility staffing note */}
      <Link to="/facility-staffing" className={`group mt-6 flex flex-col sm:flex-row sm:items-center gap-4 rounded-3xl ${CARD} ${CARD_HOVER} p-6 md:px-8`}>
        <span className={`${ICON_CIRCLE} h-12 w-12`}><Building2 className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" /></span>
        <div className="flex-1">
          <p className={`font-bold ${TEXT_INK} group-hover:text-primary transition-colors`}>Run a care facility in {place}?</p>
          <p className={`text-sm ${TEXT_MUTED}`}>We also provide HHAs, CNAs, LPNs and RNs to nursing homes, assisted living and rehab facilities.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-primary">Facility staffing <ArrowRight className="h-4 w-4" /></span>
      </Link>
    </div>
  </section>
);

/** FAQ accordion (white cards, like the service pages); answers stay in the HTML when closed. */
const AreaFaqList = ({ faqs }: { faqs: { q: string; a: string }[] }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  return (
    <div className="space-y-3">
      {faqs.map((f, i) => {
        const open = openFaq === i;
        return (
          <div key={f.q} className={`rounded-2xl ${CARD} ${open ? "border-primary/40" : ""} transition-colors`}>
            <button type="button" onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open} aria-controls={`afaq-${i}`}
              className="w-full flex items-center gap-4 text-left px-5 py-4 md:px-6 group">
              <span className={`flex-1 font-semibold leading-snug transition-colors ${open ? "text-primary" : `${TEXT_INK} group-hover:text-primary`}`}>{f.q}</span>
              <span className={`${ICON_CIRCLE} h-8 w-8`}>
                <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
              </span>
            </button>
            <div id={`afaq-${i}`} className="grid transition-all duration-300 ease-out" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
              <div className="overflow-hidden">
                <p className={`${TEXT_MUTED} leading-relaxed px-5 md:px-6 pb-5 pr-14`}>{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** "Why MintexCare" + FAQ, side by side. */
const WhyAndFaq = ({ place, faqKey, faqs }: { place: string; faqKey: string; faqs: { q: string; a: string }[] }) => (
  <section className={SECTION}>
    <div className="container mx-auto px-6 md:px-10">
      <div className="grid lg:grid-cols-[1fr_1.3fr] gap-10 xl:gap-14 items-start">
        <div>
          <SectionHead badge="Why MintexCare" light="Care" bold={<>{place} families trust</>} className="mb-7" />
          <PromiseList />
        </div>
        <div>
          <SectionHead badge="FAQ" light="Home care in" bold={place} className="mb-7" />
          <AreaFaqList key={faqKey} faqs={faqs} />
        </div>
      </div>
    </div>
  </section>
);

const County = ({ c, tel, phone }: { c: CountyArea; tel: string; phone: string }) => {
  const neighbors = c.neighbors.map(countyBySlug).filter((n): n is CountyArea => !!n);

  return (
    <>
      <section className={HERO_SECTION}>
        <div className="container mx-auto px-6 md:px-10">
          <div className={HERO_GRID}>
            <div>
              <Crumbs items={[{ label: "Home", to: "/" }, { label: "Areas We Serve", to: "/areas-we-serve" }, { label: `${c.name} County` }]} />
              <Badge>{AREA_REGION_LABEL[c.region]}</Badge>
              <TwoTone as="h1" size="hero" breakLine light="Home care in" bold={<>{c.name} County, NJ</>} className="mb-5" />
              <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed mb-8 max-w-[580px]`}>{c.intro}</p>
              <div className="mb-8"><HeroCtas tel={tel} phone={phone} /></div>
              <TrustRow />
            </div>

            {/* County card */}
            <div className="relative max-w-[500px] w-full mx-auto lg:mx-0 lg:justify-self-end">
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
            </div>
          </div>
        </div>
      </section>

      {/* TOWNS */}
      <section id="towns" className={`${SECTION} scroll-mt-24`}>
        <div className="container mx-auto px-6 md:px-10">
          <SectionHead badge="Towns we serve" light="Communities in" bold={<>{c.name} County</>} />
          <PlaceList>
            {c.towns.map(t => {
              // Towns with their own page are blue links with an arrow; the rest are plain text.
              const page = townPageFor(t);
              return page ? (
                <li key={t} className={`border-b ${LINE}`}>
                  <Link to={`/areas-we-serve/${page.slug}`} className="group flex items-center gap-2 py-3 text-[15px] font-bold text-primary hover:underline underline-offset-4">
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" /> {t} <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                </li>
              ) : (
                <li key={t} className={`${PLACE_ROW} ${TEXT_INK}`}>
                  <MapPin className="h-4 w-4 shrink-0 text-primary/60" aria-hidden="true" /> {t}
                </li>
              );
            })}
          </PlaceList>
          <p className={`text-sm ${TEXT_MUTED} mt-5`}>
            Don't see your town? We serve all of {c.name} County.{" "}
            <a href={`tel:+1${tel}`} className="text-primary font-semibold underline underline-offset-4">Call {phone}</a> to confirm.
          </p>
        </div>
      </section>

      <ServicesInArea place={`${c.name} County`} />

      <WhyAndFaq place={`${c.name} County`} faqKey={c.slug} faqs={countyFaqs(c)} />

      {/* NEARBY COUNTIES */}
      <section className={SECTION}>
        <div className="container mx-auto px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <SectionHead badge="Nearby" light="Neighboring counties" bold="we serve" className="mb-0" />
            <Link to="/areas-we-serve" className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-primary self-start md:self-auto">
              All 21 counties <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className={cardGrid}>
            {neighbors.map(n => <li key={n.slug}><CountyCard c={n} /></li>)}
          </ul>
        </div>
      </section>

      <CtaBlock tel={tel} phone={phone}
        light="Arrange home care in"
        bold={<>{c.name} County</>}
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
      <section className={HERO_SECTION}>
        <div className="container mx-auto px-6 md:px-10">
          <div className={HERO_GRID}>
            <div>
              <Crumbs items={[
                { label: "Home", to: "/" },
                { label: "Areas We Serve", to: "/areas-we-serve" },
                { label: `${county.name} County`, to: `/areas-we-serve/${county.slug}` },
                { label: t.name },
              ]} />
              <Badge>{county.name} County · {t.kind}</Badge>
              <TwoTone as="h1" size="hero" breakLine light="Home care in" bold={<>{t.name}, NJ</>} className="mb-5" />
              <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed mb-8 max-w-[580px]`}>{t.intro}</p>
              <div className="mb-8"><HeroCtas tel={tel} phone={phone} /></div>
              <TrustRow />
            </div>

            {/* Town card */}
            <div className="relative max-w-[500px] w-full mx-auto lg:mx-0 lg:justify-self-end">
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
            </div>
          </div>
        </div>
      </section>

      {/* LOCAL NOTES — three points in one white panel */}
      <section className="pb-12 md:pb-16">
        <div className="container mx-auto px-6 md:px-10">
          <ul className={`grid md:grid-cols-3 rounded-3xl ${CARD} divide-y md:divide-y-0 md:divide-x ${DIVIDE}`}>
            {t.notes.map(n => (
              <li key={n.title} className="flex items-start gap-4 p-6 md:p-7">
                <Check className="w-4 h-4 text-primary shrink-0 mt-[5px]" strokeWidth={2.5} aria-hidden="true" />
                <div>
                  <p className={`font-bold ${TEXT_INK} text-base md:text-lg leading-snug`}>{n.title}</p>
                  <p className={`text-sm ${TEXT_MUTED} mt-1.5 leading-relaxed`}>{n.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* SECTIONS + ZIPS */}
      <section id="local-area" className={`${SECTION} scroll-mt-24`}>
        <div className="container mx-auto px-6 md:px-10">
          <SectionHead badge="Where we help" light="Home care across" bold={t.name} />
          <PlaceList>
            {t.sections.map(s => (
              <li key={s} className={`${PLACE_ROW} ${TEXT_INK}`}>
                <MapPin className="h-4 w-4 shrink-0 text-primary/60" aria-hidden="true" /> {s}
              </li>
            ))}
          </PlaceList>
          <p className={`text-sm ${TEXT_MUTED} mt-5`}>
            ZIP {t.zips.length > 1 ? "codes" : "code"}: <span className={`font-semibold ${TEXT_INK}`}>{t.zips.join(", ")}</span>
            {" · "}Part of <Link to={`/areas-we-serve/${county.slug}`} className="text-primary font-semibold underline underline-offset-4">{county.name} County</Link>
          </p>
        </div>
      </section>

      <ServicesInArea place={t.name} />

      <WhyAndFaq place={t.name} faqKey={t.slug} faqs={townFaqs(t)} />

      {/* NEARBY TOWNS */}
      <section className={SECTION}>
        <div className="container mx-auto px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <SectionHead badge="Nearby" light="Nearby towns" bold="we serve" className="mb-0" />
            <Link to={`/areas-we-serve/${county.slug}`} className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-primary self-start md:self-auto">
              All of {county.name} County <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className={cardGrid}>
            {nearby.map(n => (
              <li key={n.slug}>
                <Link to={`/areas-we-serve/${n.slug}`}
                  className={`group h-full flex flex-col rounded-2xl ${CARD} ${CARD_HOVER} p-5 md:p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}>
                  <span className={`${ICON_CIRCLE} h-10 w-10 mb-4`}><MapPin className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" /></span>
                  <h3 className={`text-base md:text-[17px] font-bold ${TEXT_INK} mb-1 group-hover:text-primary transition-colors`}>{n.name}, NJ</h3>
                  <p className={`text-sm ${TEXT_MUTED} flex-1`}>{n.kind} · ZIP {n.zips[0]}</p>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary mt-4">
                    Home care in {n.name} <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBlock tel={tel} phone={phone}
        light="Arrange home care in"
        bold={t.name}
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
