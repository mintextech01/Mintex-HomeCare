import { WHATSAPP_URL } from "@/config/contact";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useState, type ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { useAdmin, type Pricing } from "@/contexts/AdminContext";
import {
  ArrowRight, Phone, MessageCircle, DollarSign, Calculator, Wallet, Clock, Moon, CalendarDays, Home, Stethoscope,
  HeartHandshake, ClipboardList, FileText, Check, ChevronDown, CreditCard, Landmark, Banknote, Smartphone,
  Receipt, PiggyBank, Users, RefreshCw, Info, Sparkles,
} from "lucide-react";
import React from "react";

// /paying-for-care (hub), /paying-for-care/cost and /paying-for-care/private-pay share this chunk.
// Only payment types MintexCare has confirmed are described (private pay). Insurance, Medicaid and
// VA pages are intentionally not built until those payers are confirmed.
//
// Design audit (site-wide pass): icons kept but plain blue (no light-blue squares); decorative
// cards turned into hairline lists/columns; steps as big numbers with their icons; dark panels
// → mist-blue panels (same style as the approved careers Apply panel); FAQ as numbered divided
// rows (heading left); CTA as a full-width band. Section labels below the page top are hidden.
// Wording unchanged.

const PAYMENT_METHODS = [
  { icon: FileText,   label: "Check" },
  { icon: CreditCard, label: "Credit / debit card" },
  { icon: Landmark,   label: "Bank transfer (ACH)" },
  { icon: Smartphone, label: "Zelle" },
  { icon: Banknote,   label: "Cash" },
];

/** Price lines that should be shown publicly (switch on and an amount entered). */
const visiblePrices = (p: Pricing) => (p.showPrices ? p.items.filter(i => i.label.trim() && i.amount.trim()) : []);
const money = (amount: string) => `$${amount.replace(/^\$\s*/, "")}`;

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

const Pill = ({ icon: Icon, children }: { icon: typeof DollarSign; children: ReactNode }) => (
  <div className="el-eyebrow mb-3">
    <Icon className="w-3.5 h-3.5 text-primary" />
    {children}
  </div>
);

const Hero = ({ trail, pill, pillIcon, title, highlight, intro, children }: {
  trail: { label: string; to?: string }[]; pill: string; pillIcon: typeof DollarSign; title: string; highlight: string; intro: string; children?: ReactNode;
}) => (
  <section className="pt-32 md:pt-40 pb-12 md:pb-14">
    <div className="container mx-auto px-6 md:px-10">
      <div className="max-w-3xl">
        <Breadcrumb trail={trail} />
        <Pill icon={pillIcon}>{pill}</Pill>
        <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
          {title}{" "}<br />{highlight}
        </h1>
        <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-8 max-w-[620px]">{intro}</p>
        {children}
      </div>
    </div>
  </section>
);

const HeroButtons = ({ tel, phone, primary = "Get a Free Quote" }: { tel: string; phone: string; primary?: string }) => (
  <div className="flex flex-wrap gap-3">
    <Link to="/free-consultation" className="el-btn-primary group">
      {primary} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
    <a href={`tel:+1${tel}`} className="el-btn-soft">
      <Phone className="h-4 w-4" /> Call {phone}
    </a>
  </div>
);

/** Left-aligned section heading with optional intro beside it on wide screens. */
const SectionHeading = ({ title, intro }: { title: ReactNode; intro?: ReactNode }) => (
  <div className={`grid ${intro ? "lg:grid-cols-2" : ""} gap-3 lg:gap-14 items-end mb-8 md:mb-10`}>
    <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">{title}</h2>
    {intro && <p className="text-muted-foreground text-lg leading-relaxed lg:pb-1">{intro}</p>}
  </div>
);

/** Numbered divided rows, same style as the other FAQs on the site. */
const FaqList = ({ faqs }: { faqs: { q: string; a: string }[] }) => {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="border-t border-border">
      {faqs.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className="border-b border-border">
            <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} aria-controls={`pfaq-${i}`}
              className="w-full flex items-center gap-4 md:gap-5 text-left py-5 md:py-6 group">
              <span aria-hidden="true" className="w-7 shrink-0 text-sm font-bold tabular-nums text-primary/60">{String(i + 1).padStart(2, "0")}</span>
              <span className={`flex-1 text-[17px] font-semibold leading-snug transition-colors ${isOpen ? "text-primary" : "text-foreground group-hover:text-primary"}`}>{f.q}</span>
              <ChevronDown className={`h-5 w-5 shrink-0 text-primary transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
            </button>
            {/* Answer stays in the HTML when closed so search engines can read it. */}
            <div id={`pfaq-${i}`} className="grid transition-all duration-300 ease-out" style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}>
              <div className="overflow-hidden">
                <p className="text-muted-foreground leading-relaxed pb-6 pl-11 md:pl-12 pr-9">{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Heading left (sticks while reading), numbered questions right — the approved FAQ layout. */
const FaqSection = ({ title, faqs }: { title: string; faqs: { q: string; a: string }[] }) => (
  <section className="py-14 md:py-20 bg-surface">
    <div className="container mx-auto px-6 md:px-10">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] gap-8 lg:gap-16 items-start">
        <div className="lg:sticky lg:top-32 lg:pt-4">
          {/* Label hidden per audit: <div className="el-eyebrow mb-3">FAQ</div> */}
          <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">{title}</h2>
          <span aria-hidden="true" className="block h-1 w-14 bg-primary rounded-full mt-5" />
        </div>
        <FaqList faqs={faqs} />
      </div>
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
            <Receipt className="w-3.5 h-3.5 text-primary" />
            Free, no-obligation quote
          </div>
          <h2 className="text-2xl md:text-4xl font-bold text-accent-foreground leading-snug mb-3">{title}</h2>
          <p className="text-accent-foreground/75 text-base leading-relaxed">{text}</p>
        </div>
        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:flex-wrap items-stretch gap-3 [&>*]:whitespace-nowrap">
          <Link to="/free-consultation" className="el-btn-primary">
            Get a Free Quote <ArrowRight className="h-4 w-4" />
          </Link>
          <a href={`tel:+1${tel}`} className="el-btn bg-background text-foreground hover:text-primary">
            <Phone className="h-4 w-4" /> Call {phone}
          </a>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="el-btn bg-background text-foreground hover:text-primary">
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
        </div>
      </div>
    </div>
  </section>
);

/** Bordered row linking to a related page, plain blue icon (was a dark card with an icon square). */
const LinkBanner = ({ to, icon: I, title, text }: { to: string; icon: typeof DollarSign; title: string; text: string }) => (
  <Link to={to} className="group flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-border bg-background p-6 md:px-8 hover:border-primary transition-colors">
    <I className="w-8 h-8 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
    <span className="flex-1">
      <span className="block font-bold text-foreground group-hover:text-primary transition-colors">{title}</span>
      <span className="block text-sm text-muted-foreground">{text}</span>
    </span>
    <ArrowRight className="h-5 w-5 text-primary transition-transform group-hover:translate-x-0.5" />
  </Link>
);

/** Steps as big blue numbers with each step's icon kept, split by hairlines. */
const NumberedSteps = ({ steps, cols }: { steps: { icon: typeof DollarSign; title: string; text: string }[]; cols: string }) => (
  <ol className={`grid ${cols} gap-x-8 border-t border-border`}>
    {steps.map(({ icon: I, title, text }, i) => (
      <li key={title} className="py-6 border-b border-border">
        <div className="flex items-center gap-3 mb-3">
          <span className="font-serif font-bold text-primary text-4xl leading-none">
            <span className="sr-only">Step </span>{i + 1}
          </span>
          <I className="w-6 h-6 text-primary/70" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <p className="font-bold text-foreground mb-1">{title}</p>
        <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
      </li>
    ))}
  </ol>
);

/** Mist-blue panel with a ticked list (was a dark charcoal card). */
const TickPanel = ({ icon: I, title, items, children }: { icon: typeof DollarSign; title: string; items: string[]; children?: ReactNode }) => (
  <div className="rounded-2xl p-8 bg-accent text-foreground">
    <I className="w-9 h-9 text-primary mb-5" strokeWidth={1.5} aria-hidden="true" />
    <h3 className="text-xl font-bold mb-5">{title}</h3>
    <ul className={`border-t border-primary/15 ${children ? "mb-8" : ""}`}>
      {items.map(t => (
        <li key={t} className="flex items-start gap-3 py-3 border-b border-primary/15 text-base text-foreground">
          <Check className="w-4 h-4 text-primary shrink-0 mt-1" strokeWidth={2.5} aria-hidden="true" />
          {t}
        </li>
      ))}
    </ul>
    {children}
  </div>
);

const QUOTE_STEPS = [
  { icon: Phone,         title: "Free consultation",   text: "Tell us what's going on. We'll explain options and typical schedules." },
  { icon: ClipboardList, title: "Free home assessment", text: "We visit to understand needs, routines and the right number of hours." },
  { icon: Receipt,       title: "Clear written quote",  text: "You get the rate and schedule in writing before anything starts." },
  { icon: HeartHandshake, title: "Care begins",         text: "Start on the agreed day, and change hours any time as needs change." },
];

/* ════════════════════════════════════════════
   /paying-for-care
   ════════════════════════════════════════════ */

const HUB_FAQS = [
  { q: "How much does home care cost?", a: "It depends on the type of care, the number of hours and the schedule. We'll give you clear pricing after a free consultation and assessment, before care starts." },
  { q: "How can we pay for care?", a: "Families pay MintexCare directly (private pay) by check, credit or debit card, bank transfer (ACH), Zelle or cash. If you have other coverage, tell us during your consultation and we'll talk through your situation." },
  { q: "Is the consultation free?", a: "Yes. The consultation and the in-home assessment are free, and there's no obligation to start care." },
  { q: "Can we start with a few hours and add more later?", a: "Yes. Many families start small and adjust hours or services as needs change." },
];

const Hub = ({ tel, phone }: { tel: string; phone: string }) => (
  <>
    <Hero trail={[{ label: "Home", to: "/" }, { label: "Costs & Payment" }]} pill="Costs & payment" pillIcon={Wallet}
      title="Paying for" highlight="home care in New Jersey"
      intro="Clear answers about what home care costs and how families pay for it. Start with a free consultation; you'll get a written quote before care begins, with no obligation.">
      <HeroButtons tel={tel} phone={phone} />
    </Hero>

    <section className="py-14 md:py-20 bg-surface">
      <div className="container mx-auto px-6 md:px-10 max-w-5xl">
        {/* The two guides as open columns between hairlines, icons kept plain (were 2 large cards) */}
        <ul className="grid md:grid-cols-2 border-y border-border">
          {[
            { to: "/paying-for-care/cost", icon: Calculator, title: "Cost of Home Care in NJ", text: "What affects the price, example care plans, and how to get a clear quote." },
            { to: "/paying-for-care/private-pay", icon: Wallet, title: "Private Pay", text: "How paying directly works, the payment methods we accept, and what to expect." },
          ].map(({ to, icon: I, title, text }, i) => (
            <li key={to} className={i === 0 ? "md:pr-10" : "border-t md:border-t-0 md:border-l border-border md:pl-10"}>
              <Link to={to} className="group h-full flex flex-col py-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm">
                <I className="w-9 h-9 text-primary mb-5" strokeWidth={1.5} aria-hidden="true" />
                <h2 className="text-2xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">{title}</h2>
                <p className="text-muted-foreground leading-relaxed flex-1">{text}</p>
                <span className="inline-flex items-center gap-1.5 text-base font-bold text-primary mt-4">
                  Read more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Insurance note: bordered row with a plain icon (was a dark card) */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-border bg-background p-6 md:px-8">
          <Info className="w-8 h-8 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <div className="flex-1">
            <p className="font-bold text-foreground">Have insurance or other benefits?</p>
            <p className="text-sm text-muted-foreground">Tell us about any coverage during your free consultation and we'll talk through your situation honestly.</p>
          </div>
          <a href={`tel:+1${tel}`} className="el-btn-primary h-11 whitespace-nowrap">
            <Phone className="h-4 w-4" /> {phone}
          </a>
        </div>
      </div>
    </section>

    <section className="py-14 md:py-20">
      <div className="container mx-auto px-6 md:px-10">
        {/* Label hidden per audit (it repeated the heading): How pricing works */}
        <SectionHeading title="How pricing works" />
        <NumberedSteps steps={QUOTE_STEPS} cols="sm:grid-cols-2 lg:grid-cols-4" />
      </div>
    </section>

    <FaqSection title="Questions about paying for care" faqs={HUB_FAQS} />
    <CtaBlock tel={tel} phone={phone} title="Get a clear, free quote" text="Tell us what your loved one needs. We'll explain the options and put the price in writing before care starts." />
  </>
);

/* ════════════════════════════════════════════
   /paying-for-care/cost
   ════════════════════════════════════════════ */

const COST_FACTORS = [
  { icon: HeartHandshake, title: "Type of care", text: "Companionship and help around the house, hands-on personal care, or skilled nursing from an RN or LPN." },
  { icon: Clock, title: "Hours per week", text: "A few hours a week, daily visits, or longer shifts. More hours usually means a more predictable schedule." },
  { icon: Moon, title: "Time of day", text: "Daytime, evenings, overnight or weekends. Some times may be priced differently." },
  { icon: Home, title: "Live-in or 24-hour care", text: "A live-in caregiver and round-the-clock shift care are arranged and priced differently." },
  { icon: Stethoscope, title: "Clinical needs", text: "Nurse visits for wound care, IV therapy or medication management are priced per visit or shift." },
  { icon: CalendarDays, title: "How long care is needed", text: "Short-term help after a hospital stay, regular ongoing care, or occasional respite." },
];

const EXAMPLE_PLANS = [
  { title: "A few hours, a few days a week", text: "Companionship, meals, light housekeeping and errands.", for: "Someone mostly independent who needs some help" },
  { title: "Daily morning or evening help", text: "Bathing, dressing, breakfast or bedtime routine and medication reminders.", for: "Someone who needs hands-on help at set times" },
  { title: "Live-in or 24-hour care", text: "A caregiver there day and night, with nurse oversight.", for: "Someone who shouldn't be alone" },
  { title: "Nurse visits", text: "Skilled visits for wound care, IV therapy or medication management, as ordered.", for: "Someone with clinical needs at home" },
];

const COST_FAQS = [
  { q: "Do you charge for the consultation or assessment?", a: "No. The consultation and the in-home assessment are free, with no obligation." },
  { q: "Will we know the price before care starts?", a: "Yes. After the assessment you get the rate and schedule in writing, before care begins." },
  { q: "Can we change the number of hours later?", a: "Yes. You can increase or reduce hours as your loved one's needs change. Just let your care coordinator know." },
  { q: "Is skilled nursing priced the same as other care?", a: "No. Nurse visits are priced separately from caregiver hours because they're provided by licensed RNs and LPNs." },
];

const Cost = ({ tel, phone }: { tel: string; phone: string }) => {
  const { pricing } = useAdmin();
  const prices = visiblePrices(pricing);
  const showTable = prices.length > 0;
  const lines = pricing.items.filter(i => i.label.trim());

  return (
    <>
      <Hero trail={[{ label: "Home", to: "/" }, { label: "Costs & Payment", to: "/paying-for-care" }, { label: "Cost of Home Care" }]} pill="Cost of care" pillIcon={Calculator}
        title="Cost of home care" highlight="in New Jersey"
        intro="Every family's needs are different, so every care plan is too. Here's what affects the cost of home care, typical care plans, and how to get a clear price for your loved one.">
        <HeroButtons tel={tel} phone={phone} />
      </Hero>

      {/* PRICES — one joined card: mist-blue header (was dark), price lines split by hairlines */}
      <section className="py-12 md:py-16 bg-surface">
        <div className="container mx-auto px-6 md:px-10 max-w-5xl">
          <div className="bg-background rounded-2xl border border-border overflow-hidden">
            <div className="px-6 md:px-9 py-7 bg-accent text-foreground">
              <div className="flex items-center gap-4">
                <DollarSign className="w-9 h-9 text-primary shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <h2 className="text-xl md:text-2xl font-bold">{showTable ? "Our rates" : "Get your price"}</h2>
                  <p className="text-muted-foreground text-sm">{showTable ? "Starting rates. Your exact rate is confirmed in writing after your free assessment." : "Prices depend on your care plan. Call or request a free quote and we'll give you clear pricing."}</p>
                </div>
              </div>
            </div>
            <ul className="divide-y divide-border">
              {lines.map(item => {
                const shown = showTable && item.amount.trim();
                return (
                  <li key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-6 md:px-9 py-5">
                    <div>
                      <p className="font-bold text-foreground">{item.label}</p>
                      {item.note && <p className="text-sm text-muted-foreground">{item.note}</p>}
                    </div>
                    {shown ? (
                      <p className="text-2xl font-extrabold text-primary whitespace-nowrap">
                        {money(item.amount)} <span className="text-sm font-semibold text-muted-foreground">{item.unit}</span>
                      </p>
                    ) : (
                      <Link to="/free-consultation" className="group inline-flex items-center gap-1.5 text-sm font-bold text-primary whitespace-nowrap">
                        Call for a free quote <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
            {(showTable && (pricing.minimumHours || pricing.note)) && (
              <div className="px-6 md:px-9 py-5 border-t border-border bg-surface text-sm text-muted-foreground space-y-1">
                {pricing.minimumHours && <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> Minimum: {pricing.minimumHours}</p>}
                {pricing.note && <p className="flex items-start gap-2"><Info className="h-4 w-4 text-primary shrink-0 mt-0.5" /> {pricing.note}</p>}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FACTORS — list with hairlines, plain icons (were cards with icon boxes) */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-6 md:px-10">
          {/* Label hidden per audit: What affects the cost */}
          <SectionHeading title="What affects the cost of care" />
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 border-t border-border">
            {COST_FACTORS.map(({ icon: I, title, text }) => (
              <li key={title} className="flex gap-4 py-6 border-b border-border">
                <I className="w-6 h-6 text-primary shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <p className="font-bold text-foreground mb-1">{title}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* EXAMPLE PLANS — open columns between hairlines (were 4 white cards) */}
      <section className="py-14 md:py-20 bg-surface">
        <div className="container mx-auto px-6 md:px-10">
          {/* Label hidden per audit: Typical care plans */}
          <SectionHeading title="Examples of how families use care" />
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 border-t border-border">
            {EXAMPLE_PLANS.map((p, i) => (
              <li key={p.title} className="flex flex-col py-6 border-b border-border">
                <span className="text-xs font-bold uppercase tracking-wider text-primary mb-3">Plan {i + 1}</span>
                <p className="font-bold text-foreground mb-2 leading-snug">{p.title}</p>
                <p className="text-sm text-muted-foreground leading-relaxed flex-1">{p.text}</p>
                <p className="text-xs text-foreground font-semibold mt-4 flex items-start gap-1.5"><Users className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" /> {p.for}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* QUOTE STEPS + TIPS */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[1.3fr_1fr] gap-10 xl:gap-14 items-start">
            <div>
              {/* Label hidden per audit: <Pill icon={Receipt}>Your quote</Pill> */}
              <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight mb-8">How you get a clear price</h2>
              <NumberedSteps steps={QUOTE_STEPS} cols="sm:grid-cols-2" />
            </div>
            <TickPanel icon={PiggyBank} title="Tips for planning your budget" items={[
              "Start with the hours that matter most, such as mornings or bedtime",
              "Combine professional care with help from family",
              "Use respite care so family caregivers can keep going",
              "Review the plan every few months as needs change",
              "Ask what's included so you can compare fairly",
            ]} />
          </div>
        </div>
      </section>

      <FaqSection title="Questions about cost" faqs={COST_FAQS} />
      <CtaBlock tel={tel} phone={phone} title="Find out what care will cost" text="A free consultation and assessment give you a clear, written price, with no obligation." />
    </>
  );
};

/* ════════════════════════════════════════════
   /paying-for-care/private-pay
   ════════════════════════════════════════════ */

const PRIVATE_BENEFITS = [
  { icon: Sparkles, title: "Start quickly", text: "No approvals or waiting periods; care can begin as soon as the plan is agreed." },
  { icon: RefreshCw, title: "Full flexibility", text: "Choose the hours, days and services you want, and change them any time." },
  { icon: HeartHandshake, title: "Care that fits", text: "The plan is built around your loved one, not around what a program will cover." },
];

const PRIVATE_FAQS = [
  { q: "Which payment methods do you accept?", a: "Check, credit or debit card, bank transfer (ACH), Zelle and cash." },
  { q: "Do we need a doctor's referral to start?", a: "Not for non-medical care such as companionship and personal care. Skilled nursing tasks follow a physician's orders, and we can help coordinate with your doctor." },
  { q: "Will we have a written agreement?", a: "Yes. Before care starts you'll receive a written service agreement with the care plan, schedule and rate." },
  { q: "Can we change or stop care later?", a: "Yes. You can adjust hours or services as needs change. Talk to your care coordinator about any changes." },
];

const PAY_STEPS = [
  { icon: Phone, title: "Free consultation", text: "Talk to a care coordinator about what your loved one needs." },
  { icon: ClipboardList, title: "Free assessment & quote", text: "We visit, then give you the care plan and rate in writing." },
  { icon: FileText, title: "Service agreement", text: "You review and sign the written agreement before care starts." },
  { icon: Receipt, title: "Care & invoices", text: "Care begins on the agreed day, and you receive clear invoices for the care provided." },
];

const PrivatePay = ({ tel, phone }: { tel: string; phone: string }) => (
  <>
    <Hero trail={[{ label: "Home", to: "/" }, { label: "Costs & Payment", to: "/paying-for-care" }, { label: "Private Pay" }]} pill="Private pay" pillIcon={Wallet}
      title="Paying privately" highlight="for home care"
      intro="Many families pay for home care directly. Private pay is simple and flexible: you choose the care, the hours and the schedule, and you can change them as needs change.">
      <HeroButtons tel={tel} phone={phone} />
    </Hero>

    {/* Benefits — open columns between hairlines, icons kept plain (were 3 cards) */}
    <section className="pb-12 md:pb-14">
      <div className="container mx-auto px-6 md:px-10">
        <ul className="grid md:grid-cols-3 border-y border-border">
          {PRIVATE_BENEFITS.map(({ icon: I, title, text }, i) => (
            <li key={title} className={`py-7 md:px-8 ${i === 0 ? "md:pl-0" : "border-t md:border-t-0 md:border-l border-border"} ${i === PRIVATE_BENEFITS.length - 1 ? "md:pr-0" : ""}`}>
              <I className="w-7 h-7 text-primary mb-4" strokeWidth={1.75} aria-hidden="true" />
              <p className="font-bold text-foreground text-lg mb-1">{title}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <section className="pt-4 pb-14 md:pb-16">
      <div className="container mx-auto px-6 md:px-10">
        <div className="grid lg:grid-cols-2 gap-10 xl:gap-16 items-start">
          <div>
            {/* Label hidden per audit: <Pill icon={CreditCard}>Payment methods</Pill> */}
            <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight mb-3">Ways you can pay</h2>
            <p className="text-muted-foreground leading-relaxed mb-7">Pay the way that's easiest for your family.</p>
            {/* List with hairlines, plain blue icons (were boxed cards with icon squares) */}
            <ul className="grid sm:grid-cols-2 gap-x-8 border-t border-border">
              {PAYMENT_METHODS.map(({ icon: I, label }) => (
                <li key={label} className="flex items-center gap-3 py-4 border-b border-border">
                  <I className="w-5 h-5 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className="font-semibold text-foreground">{label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            {/* Label hidden per audit: <div className="el-eyebrow mb-3">How it works</div> */}
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8 leading-tight">How payment works</h2>
            <NumberedSteps steps={PAY_STEPS} cols="sm:grid-cols-2" />
          </div>
        </div>

        <div className="mt-10">
          <LinkBanner to="/paying-for-care/cost" icon={Calculator} title="What will care cost?" text="See what affects the price and typical care plans." />
        </div>
      </div>
    </section>

    <FaqSection title="Questions about private pay" faqs={PRIVATE_FAQS} />
    <CtaBlock tel={tel} phone={phone} title="Ready to talk about care?" text="Get a free consultation and a clear, written quote before anything starts." />
  </>
);

/* ════════════════════════════════════════════
   PAGE
   ════════════════════════════════════════════ */

const FAQS_BY_PATH: Record<string, { q: string; a: string }[]> = {
  "/paying-for-care": HUB_FAQS,
  "/paying-for-care/cost": COST_FAQS,
  "/paying-for-care/private-pay": PRIVATE_FAQS,
};
const PAYMENT_SCHEMA_ID = "payment-faq-schema";

const Payment = () => {
  const { pathname } = useLocation();
  const { contactInfo } = useAdmin();
  const tel = contactInfo.phone.replace(/[^\d+]/g, "");
  const phone = contactInfo.phone;

  // FAQPage structured data for the current page (replaces the prerendered copy).
  useEffect(() => {
    document.getElementById(PAYMENT_SCHEMA_ID)?.remove();
    const faqs = FAQS_BY_PATH[pathname];
    if (!faqs) return;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = PAYMENT_SCHEMA_ID;
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `https://mintexcare.com${pathname}#faq`,
      "mainEntity": faqs.map(f => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })),
    });
    document.head.appendChild(script);
    return () => { document.getElementById(PAYMENT_SCHEMA_ID)?.remove(); };
  }, [pathname]);

  return (
    <>
      <Header />
      <main className="theme-el overflow-x-clip">
        {pathname === "/paying-for-care/cost" ? <Cost tel={tel} phone={phone} />
          : pathname === "/paying-for-care/private-pay" ? <PrivatePay tel={tel} phone={phone} />
          : <Hub tel={tel} phone={phone} />}
      </main>
      <Footer />
      <ScrollToTop />
      <WhatsAppButton />
      <AccessibilityButton />
    </>
  );
};

export default Payment;
