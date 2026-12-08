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
import {
  Badge, TwoTone, SectionHead, PillLink, CallPill, Crumbs, CtaPanel,
  CARD, CARD_HOVER, ICON_CIRCLE, DIVIDE, LINE, TEXT_INK, TEXT_MUTED, HERO_BG,
} from "@/components/site/ui";

// /paying-for-care (hub), /paying-for-care/cost and /paying-for-care/private-pay share this chunk.
// Only payment types MintexCare has confirmed are described (private pay). Insurance, Medicaid and
// VA pages are intentionally not built until those payers are confirmed.
//
// Homepage design language (shared kit in components/site/ui): pill badges, two-tone headings,
// white cards with mist icon circles, numbered blue step circles, FAQ as white cards, CTA panel.
// No grey bands, no motion. Wording unchanged.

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

/** Mist header / footer strip inside a white card (table header style). */
const STRIP = "bg-[#F6F9FD] dark:bg-[rgba(255,255,255,0.05)]";

/* ════════════════════════════════════════════
   SHARED PIECES
   ════════════════════════════════════════════ */

const Hero = ({ trail, pill, pillIcon: PillIcon, title, highlight, intro, children }: {
  trail: { label: string; to?: string }[]; pill: string; pillIcon: typeof DollarSign; title: string; highlight: string; intro: string; children?: ReactNode;
}) => (
  <section className={`pt-32 md:pt-40 pb-10 md:pb-14 ${HERO_BG}`}>
    <div className="container mx-auto px-6 md:px-10">
      <div className="max-w-3xl">
        <Crumbs items={trail} />
        <Badge><PillIcon className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />{pill}</Badge>
        <TwoTone as="h1" size="hero" breakLine light={title} bold={highlight} className="mb-5" />
        <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed mb-8 max-w-[620px]`}>{intro}</p>
        {children}
      </div>
    </div>
  </section>
);

const HeroButtons = ({ tel, phone, primary = "Get a Free Quote" }: { tel: string; phone: string; primary?: string }) => (
  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
    <PillLink to="/free-consultation">{primary}</PillLink>
    <CallPill tel={tel}>Call {phone}</CallPill>
  </div>
);

/** FAQ questions as white cards with a mist chevron circle (same as the service pages). */
const FaqList = ({ faqs }: { faqs: { q: string; a: string }[] }) => {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-3">
      {faqs.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className={`rounded-2xl ${CARD} ${isOpen ? "border-primary/40" : ""} transition-colors`}>
            <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} aria-controls={`pfaq-${i}`}
              className="w-full flex items-center gap-4 text-left px-5 py-4 md:px-6 md:py-5 group">
              <span className={`flex-1 text-base md:text-[17px] font-semibold leading-snug transition-colors ${isOpen ? "text-primary" : `${TEXT_INK} group-hover:text-primary`}`}>{f.q}</span>
              <span className={`${ICON_CIRCLE} h-8 w-8`}>
                <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
              </span>
            </button>
            {/* Answer stays in the HTML when closed so search engines can read it. */}
            <div id={`pfaq-${i}`} className="grid transition-all duration-300 ease-out" style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}>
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

/** Heading left (sticks while reading), questions as white cards right. */
const FaqSection = ({ light, bold, faqs }: { light: ReactNode; bold: ReactNode; faqs: { q: string; a: string }[] }) => (
  <section className="py-12 md:py-16">
    <div className="container mx-auto px-6 md:px-10">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] gap-8 lg:gap-16 items-start">
        <div className="lg:sticky lg:top-32">
          <SectionHead badge="FAQ" light={light} bold={bold} className="mb-0" />
        </div>
        <FaqList faqs={faqs} />
      </div>
    </div>
  </section>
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
        ctaLabel="Get a Free Quote"
        tel={tel}
        phone={phone}
        note="Free, no-obligation quote"
        extra={<a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">
          <MessageCircle className="h-4 w-4" /> WhatsApp</a>}
      />
    </div>
  </section>
);

/** White card linking to a related page, icon in a mist circle. */
const LinkBanner = ({ to, icon: I, title, text }: { to: string; icon: typeof DollarSign; title: string; text: string }) => (
  <Link to={to} className={`group flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl ${CARD} ${CARD_HOVER} p-5 md:p-6
                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}>
    <span className={`${ICON_CIRCLE} h-11 w-11`}>
      <I className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
    </span>
    <span className="flex-1">
      <span className={`block font-bold ${TEXT_INK} group-hover:text-primary transition-colors`}>{title}</span>
      <span className={`block text-sm ${TEXT_MUTED}`}>{text}</span>
    </span>
    <ArrowRight className="h-5 w-5 text-primary" />
  </Link>
);

type Step = { icon: typeof DollarSign; title: string; text: string };

/** Numbered blue circles. "cards": a row of white cards; "line": a vertical list joined by a line. */
const NumberedSteps = ({ steps, layout = "line", cols = "" }: { steps: Step[]; layout?: "cards" | "line"; cols?: string }) => {
  if (layout === "cards") {
    return (
      <ol className={`grid ${cols} gap-4 md:gap-5`}>
        {steps.map(({ icon: I, title, text }, i) => (
          <li key={title} className={`rounded-2xl ${CARD} p-5 md:p-6`}>
            <div className="flex items-center justify-between mb-4">
              <span className="grid place-items-center h-11 w-11 rounded-full bg-primary text-white font-bold text-base">
                <span className="sr-only">Step </span>{i + 1}
              </span>
              <I className="w-5 h-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className={`font-bold ${TEXT_INK} mb-1`}>{title}</p>
            <p className={`text-sm ${TEXT_MUTED} leading-relaxed`}>{text}</p>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ol>
      {steps.map(({ icon: I, title, text }, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={title} className={`flex gap-5 ${last ? "" : "pb-7"}`}>
            <div className="flex flex-col items-center shrink-0">
              <span className="grid place-items-center h-11 w-11 rounded-full bg-primary text-white font-bold text-base">
                <span className="sr-only">Step </span>{i + 1}
              </span>
              {!last && <span aria-hidden="true" className="flex-1 w-px mt-2 bg-primary/25" />}
            </div>
            <div className="pt-2">
              <p className={`flex items-center gap-2 font-bold ${TEXT_INK} text-lg mb-1`}>
                <I className="w-4 h-4 text-primary shrink-0" strokeWidth={2} aria-hidden="true" />
                {title}
              </p>
              <p className={`text-sm ${TEXT_MUTED} leading-relaxed`}>{text}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
};

/** White card with an icon circle, title and a ticked list. */
const TickPanel = ({ icon: I, title, items, children }: { icon: typeof DollarSign; title: string; items: string[]; children?: ReactNode }) => (
  <div className={`rounded-3xl p-6 md:p-7 ${CARD}`}>
    <span className={`${ICON_CIRCLE} h-12 w-12 mb-5`}>
      <I className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
    </span>
    <h3 className={`text-xl font-bold ${TEXT_INK} mb-4 leading-snug`}>{title}</h3>
    <ul className={`divide-y ${DIVIDE} ${children ? "mb-7" : ""}`}>
      {items.map(t => (
        <li key={t} className={`flex items-start gap-3 py-3 text-[15px] ${TEXT_INK}`}>
          <Check className="w-4 h-4 text-primary shrink-0 mt-[3px]" strokeWidth={2.5} aria-hidden="true" />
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

    <section className="pb-12 md:pb-16">
      <div className="container mx-auto px-6 md:px-10">
        {/* The two guides as white cards with mist icon circles */}
        <ul className="grid md:grid-cols-2 gap-4 md:gap-5">
          {[
            { to: "/paying-for-care/cost", icon: Calculator, title: "Cost of Home Care in NJ", text: "What affects the price, example care plans, and how to get a clear quote." },
            { to: "/paying-for-care/private-pay", icon: Wallet, title: "Private Pay", text: "How paying directly works, the payment methods we accept, and what to expect." },
          ].map(({ to, icon: I, title, text }) => (
            <li key={to}>
              <Link to={to} className={`group h-full flex flex-col rounded-2xl ${CARD} ${CARD_HOVER} p-6 md:p-7
                                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}>
                <span className={`${ICON_CIRCLE} h-11 w-11 mb-4`}>
                  <I className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h2 className={`text-xl md:text-2xl font-bold ${TEXT_INK} mb-1.5 group-hover:text-primary transition-colors`}>{title}</h2>
                <p className={`${TEXT_MUTED} leading-relaxed flex-1`}>{text}</p>
                <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-primary mt-4">
                  Read more <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Insurance note: white card, icon in a mist circle */}
        <div className={`mt-4 md:mt-5 flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl ${CARD} p-5 md:p-6`}>
          <span className={`${ICON_CIRCLE} h-11 w-11`}>
            <Info className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="flex-1">
            <p className={`font-bold ${TEXT_INK}`}>Have insurance or other benefits?</p>
            <p className={`text-sm ${TEXT_MUTED}`}>Tell us about any coverage during your free consultation and we'll talk through your situation honestly.</p>
          </div>
          <CallPill tel={tel} className="self-start sm:self-auto">{phone}</CallPill>
        </div>
      </div>
    </section>

    <section className="py-12 md:py-16">
      <div className="container mx-auto px-6 md:px-10">
        {/* Label hidden per audit (it repeated the heading): How pricing works */}
        <SectionHead light="How pricing" bold="works" />
        <NumberedSteps steps={QUOTE_STEPS} layout="cards" cols="sm:grid-cols-2 lg:grid-cols-4" />
      </div>
    </section>

    <FaqSection light="Questions about" bold="paying for care" faqs={HUB_FAQS} />
    <CtaBlock tel={tel} phone={phone} light="Get a clear," bold="free quote" text="Tell us what your loved one needs. We'll explain the options and put the price in writing before care starts." />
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

      {/* PRICES — one white card: mist header row, price lines split by hairlines */}
      <section className="pb-12 md:pb-16">
        <div className="container mx-auto px-6 md:px-10 max-w-5xl">
          <div className={`rounded-3xl ${CARD} overflow-hidden`}>
            <div className={`px-6 md:px-8 py-6 border-b ${LINE} ${STRIP}`}>
              <div className="flex items-center gap-4">
                <span className={`${ICON_CIRCLE} h-11 w-11`}>
                  <DollarSign className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <h2 className={`text-xl md:text-2xl font-bold ${TEXT_INK}`}>{showTable ? "Our rates" : "Get your price"}</h2>
                  <p className={`${TEXT_MUTED} text-sm`}>{showTable ? "Starting rates. Your exact rate is confirmed in writing after your free assessment." : "Prices depend on your care plan. Call or request a free quote and we'll give you clear pricing."}</p>
                </div>
              </div>
            </div>
            <ul className={`divide-y ${DIVIDE}`}>
              {lines.map(item => {
                const shown = showTable && item.amount.trim();
                return (
                  <li key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-6 md:px-8 py-5">
                    <div>
                      <p className={`font-bold ${TEXT_INK}`}>{item.label}</p>
                      {item.note && <p className={`text-sm ${TEXT_MUTED}`}>{item.note}</p>}
                    </div>
                    {shown ? (
                      <p className="text-2xl font-extrabold text-primary whitespace-nowrap">
                        {money(item.amount)} <span className={`text-sm font-semibold ${TEXT_MUTED}`}>{item.unit}</span>
                      </p>
                    ) : (
                      <Link to="/free-consultation" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary whitespace-nowrap underline-offset-4 hover:underline">
                        Call for a free quote <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
            {(showTable && (pricing.minimumHours || pricing.note)) && (
              <div className={`px-6 md:px-8 py-5 border-t ${LINE} ${STRIP} text-sm ${TEXT_MUTED} space-y-1`}>
                {pricing.minimumHours && <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> Minimum: {pricing.minimumHours}</p>}
                {pricing.note && <p className="flex items-start gap-2"><Info className="h-4 w-4 text-primary shrink-0 mt-0.5" /> {pricing.note}</p>}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FACTORS — white cards with mist icon circles */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10">
          {/* Label hidden per audit: What affects the cost */}
          <SectionHead light="What affects" bold="the cost of care" />
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {COST_FACTORS.map(({ icon: I, title, text }) => (
              <li key={title} className={`rounded-2xl ${CARD} p-5 md:p-6`}>
                <span className={`${ICON_CIRCLE} h-11 w-11 mb-4`}>
                  <I className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <p className={`font-bold ${TEXT_INK} mb-1`}>{title}</p>
                <p className={`text-sm ${TEXT_MUTED} leading-relaxed`}>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* EXAMPLE PLANS — white cards */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10">
          {/* Label hidden per audit: Typical care plans */}
          <SectionHead light="Examples of how" bold="families use care" />
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
            {EXAMPLE_PLANS.map((p, i) => (
              <li key={p.title} className={`flex flex-col rounded-2xl ${CARD} p-5 md:p-6`}>
                <span className="text-xs font-semibold text-primary mb-2">Plan {i + 1}</span>
                <p className={`font-bold ${TEXT_INK} mb-1.5 leading-snug`}>{p.title}</p>
                <p className={`text-sm ${TEXT_MUTED} leading-relaxed flex-1`}>{p.text}</p>
                <p className={`text-xs ${TEXT_INK} font-semibold mt-4 pt-4 border-t ${LINE} flex items-start gap-1.5`}><Users className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" /> {p.for}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* QUOTE STEPS + TIPS */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[1.3fr_1fr] gap-10 xl:gap-14 items-start">
            <div>
              {/* Label hidden per audit: <Pill icon={Receipt}>Your quote</Pill> */}
              <SectionHead light="How you get" bold="a clear price" />
              <NumberedSteps steps={QUOTE_STEPS} />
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

      <FaqSection light="Questions about" bold="cost" faqs={COST_FAQS} />
      <CtaBlock tel={tel} phone={phone} light="Find out what" bold="care will cost" text="A free consultation and assessment give you a clear, written price, with no obligation." />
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

    {/* Benefits — three points in one white panel, icons in mist circles */}
    <section className="pb-12 md:pb-16">
      <div className="container mx-auto px-6 md:px-10">
        <ul className={`grid md:grid-cols-3 rounded-3xl ${CARD} divide-y md:divide-y-0 md:divide-x ${DIVIDE}`}>
          {PRIVATE_BENEFITS.map(({ icon: I, title, text }) => (
            <li key={title} className="flex items-start gap-4 p-6 md:p-7">
              <span className={`${ICON_CIRCLE} h-11 w-11`}>
                <I className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <p className={`font-bold ${TEXT_INK} text-base md:text-lg leading-snug`}>{title}</p>
                <p className={`text-sm ${TEXT_MUTED} mt-1.5 leading-relaxed`}>{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <section className="py-12 md:py-16">
      <div className="container mx-auto px-6 md:px-10">
        <div className="grid lg:grid-cols-2 gap-12 xl:gap-16 items-start">
          <div>
            {/* Label hidden per audit: <Pill icon={CreditCard}>Payment methods</Pill> */}
            <SectionHead light="Ways you" bold="can pay" intro="Pay the way that's easiest for your family." className="mb-7" />
            {/* Payment methods as small white cards with mist icon circles */}
            <ul className="grid sm:grid-cols-2 gap-3">
              {PAYMENT_METHODS.map(({ icon: I, label }) => (
                <li key={label} className={`flex items-center gap-3 rounded-2xl ${CARD} px-4 py-3`}>
                  <span className={`${ICON_CIRCLE} h-9 w-9`}>
                    <I className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className={`font-semibold ${TEXT_INK}`}>{label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            {/* Label hidden per audit: <div className="el-eyebrow mb-3">How it works</div> */}
            <SectionHead light="How payment" bold="works" className="mb-8" />
            <NumberedSteps steps={PAY_STEPS} />
          </div>
        </div>

        <div className="mt-10">
          <LinkBanner to="/paying-for-care/cost" icon={Calculator} title="What will care cost?" text="See what affects the price and typical care plans." />
        </div>
      </div>
    </section>

    <FaqSection light="Questions about" bold="private pay" faqs={PRIVATE_FAQS} />
    <CtaBlock tel={tel} phone={phone} light="Ready to talk" bold="about care?" text="Get a free consultation and a clear, written quote before anything starts." />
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
