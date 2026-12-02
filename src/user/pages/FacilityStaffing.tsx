import { WHATSAPP_URL } from "@/config/contact";
import PhotoFacts from "@/components/PhotoFacts";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useState, type ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import AnimatedSection from "@/components/AnimatedSection";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAdmin } from "@/contexts/AdminContext";
import { usePageImages } from "@/hooks/usePageImages";
import { useSpamGuard } from "@/hooks/useSpamGuard";
import { useToast } from "@/hooks/use-toast";
import { PENDING_IMAGE } from "@/config/siteImageConfig";
import { STAFFING_ROLES, STAFFING_FAQS, FACILITY_TYPES, type StaffingRole } from "@/data/staffing";
import { trackLead, type LeadSource } from "@/lib/leads";
import {
  ArrowRight, Phone, MessageCircle, Check, CheckCircle2, ShieldCheck, Clock, Building2, Users, CalendarDays,
  CalendarClock, CalendarRange, BadgeCheck, FileSearch, HeartPulse, Brain, Home, Activity, Hospital,
  ChevronDown, Send, Loader2, ClipboardCheck, Handshake, UserCheck,
} from "lucide-react";
import React from "react";

// /facility-staffing, /facility-staffing/roles and /facility-staffing/request-staff share this chunk.

const REQUEST_PATH = "/facility-staffing/request-staff";

/* ════════════════════════════════════════════
   SHARED PIECES
   ════════════════════════════════════════════ */

/**
 * Section labels below the page top are hidden per the design audit. The label text stays at each
 * call site; return <div className="el-eyebrow mb-3">{children}</div> here to bring them back.
 */
 
const Eyebrow = (_props: { children: ReactNode; onSurface?: boolean }) => null;

/** Left-aligned section heading with optional intro beside it on wide screens. */
const SectionHeading = ({ title, intro }: { title: ReactNode; intro?: ReactNode }) => (
  <div className={`grid ${intro ? "lg:grid-cols-2" : ""} gap-3 lg:gap-14 items-end mb-8 md:mb-10`}>
    <h2 className="text-3xl md:text-[2.625rem] font-bold text-foreground leading-tight">{title}</h2>
    {intro && <p className="text-muted-foreground text-lg leading-relaxed lg:pb-1">{intro}</p>}
  </div>
);

const Pill = ({ icon: Icon, children, onSurface = false }: { icon?: typeof Building2; children: ReactNode; onSurface?: boolean }) => (
  <div className={`el-eyebrow mb-3`}>
    {Icon && <Icon className="w-3.5 h-3.5 text-primary" />}
    {children}
  </div>
);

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

const CallButton = ({ tel, phone }: { tel: string; phone: string }) => (
  <a href={`tel:+1${tel}`} className="el-btn-soft">
    <Phone className="h-4 w-4" /> Call {phone}
  </a>
);

/** Full-width mist-blue band (was a rounded box): text left, buttons right. */
const CtaBanner = ({ tel, phone, title, text }: { tel: string; phone: string; title: string; text: string }) => (
  <section className="py-12 md:py-16 bg-accent">
    <div className="container mx-auto px-6 md:px-10">
      <div className="grid lg:grid-cols-[1fr_auto] gap-8 lg:gap-14 items-center">
        <div className="max-w-2xl">
          <div className="el-eyebrow mb-3">
            <Handshake className="w-3.5 h-3.5 text-primary" />
            Partner with MintexCare
          </div>
          <h2 className="text-2xl md:text-4xl font-bold text-accent-foreground leading-snug mb-3">{title}</h2>
          <p className="text-accent-foreground/75 text-base leading-relaxed">{text}</p>
        </div>
        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:flex-wrap items-stretch gap-3 [&>*]:whitespace-nowrap">
          <Link to={REQUEST_PATH} className="el-btn-primary">
            Request Staff <ArrowRight className="h-4 w-4" />
          </Link>
          <a href={`tel:+1${tel}`} className="el-btn bg-background text-foreground hover:text-primary">
            <Phone className="h-4 w-4" /> Call {phone}
          </a>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
            className="el-btn bg-background text-foreground hover:text-primary">
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
        </div>
      </div>
    </div>
  </section>
);

/** Role as an open list cell (hairline below) — plain blue icon, role code in bold blue. Was a card with an icon square + pill. */
 
const RoleCard = ({ role }: { role: StaffingRole; i?: number }) => {
  const Icon = role.icon;
  return (
    <Link to={`/facility-staffing/roles#${role.code.toLowerCase()}`}
      className="group h-full flex flex-col py-7 border-b border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm">
      <div className="flex items-center justify-between gap-3 mb-4">
        <Icon className="w-7 h-7 text-primary" strokeWidth={1.75} aria-hidden="true" />
        <span className="text-sm font-extrabold tracking-wider text-primary">{role.code}</span>
      </div>
      <h3 className="font-bold text-foreground text-lg leading-snug mb-2 group-hover:text-primary transition-colors">{role.title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed flex-1">{role.summary}</p>
      <span className="inline-flex items-center gap-1.5 text-base font-bold text-primary mt-3">
        View role <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
};

/* ════════════════════════════════════════════
   /facility-staffing (overview + partner FAQ)
   ════════════════════════════════════════════ */

const FACILITIES = [
  { icon: Hospital,  label: "Skilled nursing facilities" },
  { icon: Home,      label: "Assisted living communities" },
  { icon: Activity,  label: "Rehabilitation centers" },
  { icon: Brain,     label: "Memory care communities" },
  { icon: Building2, label: "Long-term care facilities" },
  { icon: Users,     label: "Group homes" },
];

const OPTIONS = [
  { icon: CalendarDays,  title: "Per diem shifts",      text: "Cover call-outs, vacations and busy days, one shift at a time." },
  { icon: CalendarRange, title: "Short-term contracts", text: "Steady coverage for weeks or months during leave, a census increase or a hiring gap." },
  { icon: CalendarClock, title: "Long-term placements", text: "Consistent staff who learn your residents, routines and systems." },
];

const PROCESS = [
  { icon: ClipboardCheck, title: "Send a request",   text: "Tell us the role, shifts, start date and anything staff should know." },
  { icon: UserCheck,      title: "We match staff",   text: "We select screened, qualified staff who fit the role and your setting." },
  { icon: CalendarDays,   title: "Confirm details",  text: "We confirm names, credentials and shift details with your team." },
  { icon: HeartPulse,     title: "Ongoing support",  text: "We check in on every assignment and act quickly on your feedback." },
];

const SCREENING = [
  { icon: BadgeCheck, text: "Licenses and certifications verified" },
  { icon: FileSearch, text: "Background checks and references" },
  { icon: HeartPulse, text: "Required health screenings confirmed" },
  { icon: ShieldCheck, text: "Orientation to your facility's expectations" },
];

const Overview = ({ tel, phone }: { tel: string; phone: string }) => {
  const { siteImages } = useAdmin();
  usePageImages("/facility-staffing", ["staffingHero"]);
  const photo = siteImages.staffingHero;
  const hasPhoto = !!photo && photo !== PENDING_IMAGE;
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* HERO */}
      <section className="pt-32 md:pt-40 pb-12 md:pb-14">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[1.1fr_1fr] 2xl:grid-cols-[minmax(0,680px)_minmax(0,1fr)] gap-12 xl:gap-16 items-center">
            <AnimatedSection>
              <Breadcrumb trail={[{ label: "Home", to: "/" }, { label: "Facility Staffing" }]} />
              <Pill icon={Building2}>Facility staffing</Pill>
              <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
                Reliable staffing for{" "}<br />
                NJ care facilities
              </h1>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-8 max-w-[560px]">
                Short-staffed? MintexCare provides screened home health aides, CNAs, LPNs and RNs to skilled nursing,
                assisted living, rehab and long-term care facilities across New Jersey, from a single shift to long-term placements.
              </p>
              <div className="flex flex-wrap gap-3 mb-9">
                <Link to={REQUEST_PATH} className="el-btn-primary group">
                  Request Staff <ArrowRight className="h-4 w-4 transition-transform" />
                </Link>
                <CallButton tel={tel} phone={phone} />
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                {[
                  { icon: ShieldCheck, label: "Screened & verified staff" },
                  { icon: Users,       label: "HHA · CNA · LPN · RN" },
                  { icon: Clock,       label: "Office: Mon–Fri, 9–5" },
                ].map(({ icon: I, label }) => (
                  <div key={label} className="flex items-center gap-2 text-sm font-semibold text-foreground/80">
                    <I className="w-4 h-4 text-primary" /><span>{label}</span>
                  </div>
                ))}
              </div>
            </AnimatedSection>

            <AnimatedSection delay={0.1} className="relative max-w-[520px] 2xl:max-w-none w-full mx-auto lg:mx-0 lg:justify-self-end">
              <div>
                <div className="relative rounded-lg overflow-hidden aspect-[4/4.2] 2xl:aspect-auto 2xl:h-[560px]">
                  {hasPhoto ? (
                    <img src={photo} alt="MintexCare nurse staffing a care facility" className="w-full h-full object-cover" loading="eager" />
                  ) : (
                    <div className="w-full h-full relative flex items-center justify-center bg-accent">
                      <div className="relative grid grid-cols-2 gap-3">
                        {STAFFING_ROLES.map(r => {
                          const I = r.icon;
                          return (
                            <div key={r.code} className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl flex flex-col items-center justify-center gap-1.5 bg-background border border-border">
                              <I className="w-8 h-8 text-primary" strokeWidth={1.6} />
                              <span className="text-foreground font-bold text-sm tracking-wide">{r.code}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <PhotoFacts plain facts={[
                { icon: CalendarDays, title: "Per diem to long-term", text: "Flexible coverage" },
                { icon: BadgeCheck, title: "Credentials verified", text: "Before every placement" },
              ]} />
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* WHO WE SERVE */}
      <section className="pb-12 md:pb-14">
        <div className="container mx-auto px-6 md:px-10">
          <AnimatedSection>
            <div className="text-center mb-10">
              <Eyebrow>Who we serve</Eyebrow>
              <h2 className="text-3xl md:text-[2.625rem] font-bold text-foreground leading-tight">Facilities we staff</h2>
            </div>
            <ul className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-x-8 gap-y-10">
              {FACILITIES.map(({ icon: I, label }) => (
                <li key={label} className="flex flex-col items-center text-center">
                  <I className="w-9 h-9 text-primary mb-4" strokeWidth={1.5} aria-hidden="true" />
                  <p className="text-lg font-bold text-foreground leading-snug max-w-[12rem]">{label}</p>
                </li>
              ))}
            </ul>
          </AnimatedSection>
        </div>
      </section>

      {/* ROLES */}
      <section className="py-14 md:py-20 bg-surface">
        <div className="container mx-auto px-6 md:px-10">
          <Eyebrow onSurface>Roles we staff</Eyebrow>
          <SectionHeading title={<>Aides &amp; nurses</>} intro="Qualified staff for every level of care on your floor" />
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 border-t border-border">
            {STAFFING_ROLES.map(r => <li key={r.code}><RoleCard role={r} /></li>)}
          </ul>
        </div>
      </section>

      {/* STAFFING OPTIONS */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-6 md:px-10">
          <Eyebrow>Staffing options</Eyebrow>
          <SectionHeading title="Per diem, short-term or long-term" intro="One shift, a few months or long term: tell us what your team needs" />
          {/* Open columns between hairlines, plain icons (were 3 cards with icon squares) */}
          <ul className="grid md:grid-cols-3 border-y border-border">
            {OPTIONS.map(({ icon: I, title, text }, i) => (
              <li key={title} className={`py-8 md:px-8 ${i === 0 ? "md:pl-0" : "border-t md:border-t-0 md:border-l border-border"} ${i === OPTIONS.length - 1 ? "md:pr-0" : ""}`}>
                <I className="w-8 h-8 text-primary mb-5" strokeWidth={1.75} aria-hidden="true" />
                <h3 className="text-xl font-bold text-foreground mb-2">{title}</h3>
                <p className="text-muted-foreground leading-relaxed">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* HOW IT WORKS + SCREENING */}
      <section className="py-14 md:py-20 bg-surface">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[1.3fr_1fr] gap-10 xl:gap-14 items-start">
            <AnimatedSection>
              {/* Label hidden per audit: <Pill onSurface>How it works</Pill> */}
              <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight mb-8">
                How facility staffing works
              </h2>
              {/* Big blue numbers with each step's icon kept (were boxes with icon squares + "Step N" pills) */}
              <ol className="grid sm:grid-cols-2 gap-x-8 border-t border-border">
                {PROCESS.map(({ icon: I, title, text }, i) => (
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
            </AnimatedSection>

            <AnimatedSection delay={0.1} className="lg:sticky lg:top-32">
              {/* Action panel kept — white with a hairline (was dark), plain icons kept */}
              <div className="rounded-xl p-8 bg-background border border-border">
                <ShieldCheck className="w-9 h-9 text-primary mb-5" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="text-xl font-bold text-foreground mb-5 leading-snug">Every placement is screened</h3>
                <ul className="mb-7 border-t border-border">
                  {SCREENING.map(({ icon: I, text }) => (
                    <li key={text} className="flex items-start gap-3 py-3 border-b border-border text-base text-foreground">
                      <I className="w-4 h-4 mt-1 shrink-0 text-primary" aria-hidden="true" />{text}
                    </li>
                  ))}
                </ul>
                <Link to={REQUEST_PATH} className="el-btn-primary w-full group">
                  Request Staff <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* PARTNER FAQ */}
      <section id="faq" className="py-14 md:py-20 scroll-mt-28">
        <div className="container mx-auto px-6 md:px-10">
          {/* Heading left (sticks while you read the questions), numbered divided rows right */}
          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] gap-8 lg:gap-16 items-start">
            <div className="lg:sticky lg:top-32 lg:pt-4">
              <Eyebrow>Partner FAQ</Eyebrow>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">Facility staffing FAQ</h2>
              <span aria-hidden="true" className="block h-1 w-14 bg-primary rounded-full mt-5" />
            </div>
            <div className="border-t border-border">
              {STAFFING_FAQS.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={f.q} className="border-b border-border">
                    <button type="button" onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open} aria-controls={`sfaq-${i}`}
                      className="w-full flex items-center gap-4 md:gap-5 text-left py-5 md:py-6 group">
                      <span aria-hidden="true" className="w-7 shrink-0 text-sm font-bold tabular-nums text-primary/60">{String(i + 1).padStart(2, "0")}</span>
                      <span className={`flex-1 text-[17px] font-semibold leading-snug transition-colors ${open ? "text-primary" : "text-foreground group-hover:text-primary"}`}>{f.q}</span>
                      <ChevronDown className={`h-5 w-5 shrink-0 text-primary transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                    </button>
                    {/* Answer stays in the HTML when closed so search engines can read it. */}
                    <div id={`sfaq-${i}`} className="grid transition-all duration-300 ease-out" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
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

      <CtaBanner tel={tel} phone={phone}
        title="Need coverage for an upcoming shift?"
        text="Send us your staffing request and our team will follow up to confirm details, or call us Monday to Friday, 9 AM – 5 PM for urgent coverage." />
    </>
  );
};

/* ════════════════════════════════════════════
   /facility-staffing/roles
   ════════════════════════════════════════════ */

const Roles = ({ tel, phone }: { tel: string; phone: string }) => (
  <>
    <section className="pt-32 md:pt-40 pb-10 md:pb-12">
      <div className="container mx-auto px-6 md:px-10">
        <AnimatedSection className="max-w-3xl">
          <Breadcrumb trail={[{ label: "Home", to: "/" }, { label: "Facility Staffing", to: "/facility-staffing" }, { label: "Roles" }]} />
          <Pill icon={Users}>Roles we staff</Pill>
          <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
            HHA, CNA, LPN &amp; RN{" "}<br />staffing
          </h1>
          <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-8 max-w-[620px]">
            See what each role covers, the settings we staff and the credentials we verify, then request the staff you need.
          </p>
          <div className="flex flex-wrap gap-3">
            {STAFFING_ROLES.map(r => (
              <a key={r.code} href={`#${r.code.toLowerCase()}`}
                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-foreground bg-background border border-border transition-colors hover:border-primary hover:text-primary">
                <r.icon className="h-4 w-4 text-primary" /> {r.code}
              </a>
            ))}
          </div>
        </AnimatedSection>
      </div>
    </section>

    <section className="py-12 md:py-16 bg-surface">
      <div className="container mx-auto px-6 md:px-10 space-y-5">
        {STAFFING_ROLES.map((r) => {
          const Icon = r.icon;
          return (
            <AnimatedSection key={r.code}>
              {/* One joined panel per role (same idea as the approved Apply panel): mist-blue side + white body */}
              <article id={r.code.toLowerCase()} className="scroll-mt-32 bg-background rounded-2xl overflow-hidden border border-border grid lg:grid-cols-[340px_1fr]">
                <div className="p-7 md:p-9 bg-accent text-foreground">
                  <Icon className="w-9 h-9 text-primary mb-5" strokeWidth={1.5} aria-hidden="true" />
                  <p className="text-5xl font-extrabold leading-none mb-2 text-primary">{r.code}</p>
                  <h2 className="text-xl font-bold mb-4">{r.title}</h2>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-7">{r.summary}</p>
                  <Link to={`${REQUEST_PATH}?role=${r.code}`} className="el-btn-primary group">
                    Request {r.code}s <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
                <div className="p-6 md:p-9 grid md:grid-cols-2 gap-8">
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-3">Typical duties</p>
                    <ul className="border-t border-border">
                      {r.duties.map(d => (
                        <li key={d} className="flex items-start gap-3 py-2.5 border-b border-border text-foreground leading-snug">
                          <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" strokeWidth={2.5} aria-hidden="true" />
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-7">
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-4">Settings</p>
                      <div className="flex flex-wrap gap-2">
                        {r.settings.map(s => (
                          <span key={s} className="text-sm text-foreground/85 bg-surface rounded-full px-3.5 py-1.5">{s}</span>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-lg border border-border p-5">
                      <div className="flex items-start gap-3">
                        <BadgeCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-foreground mb-1">Credential verified</p>
                          <p className="text-sm text-muted-foreground leading-snug">{r.credential}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </AnimatedSection>
          );
        })}
      </div>
    </section>

    <CtaBanner tel={tel} phone={phone}
      title="Tell us which roles you need"
      text="Send one request for any mix of aides and nurses. We'll confirm availability and next steps with your team." />
  </>
);

/* ════════════════════════════════════════════
   /facility-staffing/request-staff
   ════════════════════════════════════════════ */

const SHIFTS = ["Day", "Evening", "Night", "Weekend"];
const DURATIONS = ["Per diem / single shifts", "Short-term contract", "Long-term placement", "Not sure yet"];

const EMPTY_FORM = {
  facilityName: "", facilityType: "", location: "", contactName: "", jobTitle: "",
  email: "", phone: "", staffCount: "", startDate: "", duration: "", notes: "",
  roles: [] as string[], shifts: [] as string[],
};

const FieldLabel = ({ htmlFor, children, required = false }: { htmlFor?: string; children: ReactNode; required?: boolean }) => (
  <label htmlFor={htmlFor} className="block text-sm font-semibold text-foreground/70 mb-1.5">
    {children}{required && <span className="text-primary"> *</span>}
  </label>
);

const TogglePill = ({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: ReactNode }) => (
  <label className={`cursor-pointer select-none inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold border transition-colors focus-within:ring-2 focus-within:ring-ring/40 ${
    checked ? "bg-primary text-primary-foreground border-primary" : "text-foreground/75 bg-background border-border hover:border-primary"
  }`}>
    <input type="checkbox" className="sr-only" checked={checked} onChange={onChange} />
    {checked ? <CheckCircle2 className="h-4 w-4" /> : <span className="h-4 w-4 rounded-full border-2 border-current opacity-50" />}
    {children}
  </label>
);

const RequestStaff = ({ tel, phone }: { tel: string; phone: string }) => {
  const { addSubmission } = useAdmin();
  const { toast } = useToast();
  const spamGuard = useSpamGuard();
  const [params] = useSearchParams();
  const preset = STAFFING_ROLES.find(r => r.code === params.get("role")?.toUpperCase())?.code;
  const [form, setForm] = useState<typeof EMPTY_FORM>({ ...EMPTY_FORM, roles: preset ? [preset] : [] });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const set = (key: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }));
  const toggle = (key: "roles" | "shifts", value: string) =>
    setForm(f => ({ ...f, [key]: f[key].includes(value) ? f[key].filter(v => v !== value) : [...f[key], value] }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (spamGuard.isSpam()) {
      navigate("/thank-you", { state: { source: "staffing" satisfies LeadSource } });
      return;
    }
    if (!form.facilityName.trim() || !form.contactName.trim() || !form.email.trim() || !form.phone.trim()) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    if (form.roles.length === 0) {
      toast({ title: "Please choose at least one role", variant: "destructive" });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast({ title: "Please enter a valid email address", variant: "destructive" });
      return;
    }
    if (!/^[\d\s\-+()]{7,}$/.test(form.phone.trim())) {
      toast({ title: "Please enter a valid phone number", variant: "destructive" });
      return;
    }

    // Saved as a "contact" submission (service: Facility Staffing) so it shows in Admin → Submissions
    // without changing the Firestore rules. Details go in the message, one per line.
    const message = [
      `Facility: ${form.facilityName.trim()}${form.facilityType ? ` (${form.facilityType})` : ""}`,
      form.location.trim() && `Location: ${form.location.trim()}`,
      `Contact: ${form.contactName.trim()}${form.jobTitle.trim() ? `, ${form.jobTitle.trim()}` : ""}`,
      `Roles needed: ${form.roles.join(", ")}`,
      form.staffCount.trim() && `Number of staff: ${form.staffCount.trim()}`,
      form.shifts.length > 0 && `Shifts: ${form.shifts.join(", ")}`,
      form.startDate && `Start date: ${form.startDate}`,
      form.duration && `Assignment: ${form.duration}`,
      form.notes.trim() && `\nNotes:\n${form.notes.trim().slice(0, 3000)}`,
    ].filter(Boolean).join("\n");

    setSubmitting(true);
    try {
      await addSubmission({
        type: "contact",
        name: form.contactName.trim().slice(0, 100),
        email: form.email.trim().slice(0, 200),
        phone: form.phone.trim().slice(0, 40),
        service: `Facility Staffing: ${form.roles.join(", ")}`,
        message: message.slice(0, 5000),
      });
      trackLead("staffing", { roles: form.roles.join(",") });
      spamGuard.reset();
      navigate("/thank-you", { state: { source: "staffing" satisfies LeadSource, name: form.contactName.trim().split(" ")[0] } });
    } catch {
      toast({ title: "Request could not be sent", description: `Please try again or call us at ${phone}.`, variant: "destructive" });
      setSubmitting(false);
    }
  };

  const inputCls = "font-sans h-12 rounded-xl border-border bg-background";

  return (
    <>
      <section className="pt-32 md:pt-40 pb-12">
        <div className="container mx-auto px-6 md:px-10">
          <AnimatedSection className="max-w-3xl">
            <Breadcrumb trail={[{ label: "Home", to: "/" }, { label: "Facility Staffing", to: "/facility-staffing" }, { label: "Request Staff" }]} />
            <Pill icon={ClipboardCheck}>For facilities</Pill>
            <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
              Request facility staff
            </h1>
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-[620px]">
              Tell us about the shifts you need to cover. Our staffing team will follow up to confirm availability, rates and next steps.
            </p>
          </AnimatedSection>
        </div>
      </section>

      <section className="pb-16 md:pb-20">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[1fr_340px] gap-5 lg:gap-8 items-start max-w-6xl mx-auto">

            {/* Form (a successful request goes to /thank-you) */}
            <AnimatedSection>
              <div className="el-card rounded-2xl shadow-[0_10px_40px_-18px_rgba(34,39,46,0.25)]">
                  <form onSubmit={handleSubmit} className="relative p-6 sm:p-8 md:p-10 space-y-9" noValidate>
                    {spamGuard.honeypotField}

                    {/* Roles */}
                    <fieldset>
                      <legend className="text-lg font-bold text-foreground mb-1">What staff do you need?</legend>
                      <p className="text-sm text-muted-foreground mb-4">Choose one or more roles. <span className="text-primary">*</span></p>
                      <div className="flex flex-wrap gap-2.5">
                        {STAFFING_ROLES.map(r => (
                          <TogglePill key={r.code} checked={form.roles.includes(r.code)} onChange={() => toggle("roles", r.code)}>
                            {r.code} <span className="font-normal opacity-80 hidden sm:inline">· {r.title}</span>
                          </TogglePill>
                        ))}
                      </div>
                    </fieldset>

                    {/* Schedule */}
                    <fieldset>
                      <legend className="text-lg font-bold text-foreground mb-4">Shifts &amp; schedule</legend>
                      <div className="flex flex-wrap gap-2.5 mb-5">
                        {SHIFTS.map(s => (
                          <TogglePill key={s} checked={form.shifts.includes(s)} onChange={() => toggle("shifts", s)}>{s}</TogglePill>
                        ))}
                      </div>
                      <div className="grid sm:grid-cols-3 gap-4">
                        <div>
                          <FieldLabel htmlFor="rs-count">Number of staff</FieldLabel>
                          <Input id="rs-count" type="number" min={1} max={99} inputMode="numeric" placeholder="e.g. 2" value={form.staffCount} onChange={set("staffCount")} className={inputCls} />
                        </div>
                        <div>
                          <FieldLabel htmlFor="rs-start">Start date</FieldLabel>
                          <Input id="rs-start" type="date" value={form.startDate} onChange={set("startDate")} className={inputCls} />
                        </div>
                        <div>
                          <FieldLabel htmlFor="rs-duration">Assignment</FieldLabel>
                          <Select value={form.duration} onValueChange={v => setForm(f => ({ ...f, duration: v }))}>
                            <SelectTrigger id="rs-duration" className="font-sans h-12 rounded-xl border-border bg-background"><SelectValue placeholder="Select" /></SelectTrigger>
                            <SelectContent>{DURATIONS.map(d => <SelectItem key={d} value={d} className="font-sans">{d}</SelectItem>)}</SelectContent>
                          </Select>
                        </div>
                      </div>
                    </fieldset>

                    {/* Facility */}
                    <fieldset className="space-y-4">
                      <legend className="text-lg font-bold text-foreground mb-4">Your facility</legend>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <FieldLabel htmlFor="rs-facility" required>Facility name</FieldLabel>
                          <Input id="rs-facility" required autoComplete="organization" value={form.facilityName} onChange={set("facilityName")} className={inputCls} />
                        </div>
                        <div>
                          <FieldLabel htmlFor="rs-type">Facility type</FieldLabel>
                          <Select value={form.facilityType} onValueChange={v => setForm(f => ({ ...f, facilityType: v }))}>
                            <SelectTrigger id="rs-type" className="font-sans h-12 rounded-xl border-border bg-background"><SelectValue placeholder="Select facility type" /></SelectTrigger>
                            <SelectContent>{FACILITY_TYPES.map(t => <SelectItem key={t} value={t} className="font-sans">{t}</SelectItem>)}</SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div>
                        <FieldLabel htmlFor="rs-location">City / town</FieldLabel>
                        <Input id="rs-location" placeholder="e.g. Edison, NJ" autoComplete="address-level2" value={form.location} onChange={set("location")} className={inputCls} />
                      </div>
                    </fieldset>

                    {/* Contact */}
                    <fieldset className="space-y-4">
                      <legend className="text-lg font-bold text-foreground mb-4">Your contact details</legend>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <FieldLabel htmlFor="rs-name" required>Your name</FieldLabel>
                          <Input id="rs-name" required autoComplete="name" value={form.contactName} onChange={set("contactName")} className={inputCls} />
                        </div>
                        <div>
                          <FieldLabel htmlFor="rs-title">Job title</FieldLabel>
                          <Input id="rs-title" placeholder="e.g. Director of Nursing" autoComplete="organization-title" value={form.jobTitle} onChange={set("jobTitle")} className={inputCls} />
                        </div>
                        <div>
                          <FieldLabel htmlFor="rs-email" required>Work email</FieldLabel>
                          <Input id="rs-email" type="email" required autoComplete="email" value={form.email} onChange={set("email")} className={inputCls} />
                        </div>
                        <div>
                          <FieldLabel htmlFor="rs-phone" required>Phone</FieldLabel>
                          <Input id="rs-phone" type="tel" required autoComplete="tel" value={form.phone} onChange={set("phone")} className={inputCls} />
                        </div>
                      </div>
                      <div>
                        <FieldLabel htmlFor="rs-notes">Anything else we should know?</FieldLabel>
                        <Textarea id="rs-notes" rows={4} maxLength={3000} placeholder="Unit, special skills (e.g. dementia care, IV certified), parking, orientation…" value={form.notes} onChange={set("notes")} className="font-sans rounded-xl border-border bg-background resize-none" />
                      </div>
                    </fieldset>

                    <div>
                      <button type="submit" disabled={submitting}
                        className="el-btn-primary w-full h-14 text-base disabled:opacity-70 disabled:cursor-not-allowed">
                        {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : <><Send className="h-4 w-4" /> Send Staffing Request</>}
                      </button>
                      <p className="text-xs text-center text-muted-foreground mt-3">
                        We'll only use your details to respond to this request. See our{" "}
                        <Link to="/privacy-policy" className="underline">Privacy Policy</Link>.
                      </p>
                    </div>
                  </form>
              </div>
            </AnimatedSection>

            {/* Sidebar */}
            <aside className="space-y-4 lg:sticky lg:top-32">
              {/* Mist-blue panel (same style as the approved careers Apply panel), blue call button */}
              <div className="rounded-2xl p-7 bg-accent text-foreground">
                <Phone className="w-8 h-8 text-primary mb-4" strokeWidth={1.5} aria-hidden="true" />
                <p className="text-sm font-semibold text-muted-foreground mb-2">Urgent shift?</p>
                <p className="text-xl font-bold mb-2 leading-snug">Call our staffing line</p>
                <p className="text-muted-foreground text-sm mb-6">Monday to Friday, 9 AM – 5 PM, for same-day and next-day coverage requests.</p>
                <a href={`tel:+1${tel}`} className="el-btn-primary w-full">
                  <Phone className="h-4 w-4" /> {phone}
                </a>
              </div>
              {/* Small numbered timeline, step icons kept (were icon squares) */}
              <div className="rounded-2xl border border-border bg-background p-7">
                <p className="text-sm font-semibold text-muted-foreground mb-5">What happens next</p>
                <ol>
                  {PROCESS.slice(1).map(({ icon: I, title, text }, i, arr) => {
                    const last = i === arr.length - 1;
                    return (
                      <li key={title} className="flex gap-3.5">
                        <div className="flex flex-col items-center">
                          <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 text-xs font-bold">{i + 1}</span>
                          {!last && <span aria-hidden="true" className="w-px flex-1 min-h-[14px] bg-primary/30 my-1" />}
                        </div>
                        <div className={last ? "" : "pb-4"}>
                          <p className="flex items-center gap-2 font-bold text-foreground text-sm pt-1"><I className="w-4 h-4 text-primary" aria-hidden="true" /> {title}</p>
                          <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
              <Link to="/facility-staffing#faq" className="group flex items-center justify-between gap-3 el-card rounded-xl px-5 py-4 transition-colors text-sm font-semibold text-foreground hover:border-primary hover:text-primary">
                Partner FAQ <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-0.5" />
              </Link>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
};

/* ════════════════════════════════════════════
   PAGE
   ════════════════════════════════════════════ */

const STAFFING_SCHEMA_ID = "staffing-schema";

const FacilityStaffing = () => {
  const { pathname, hash } = useLocation();
  const { contactInfo } = useAdmin();
  const tel = contactInfo.phone.replace(/[^\d+]/g, "");
  const phone = contactInfo.phone;

  // App scrolls to the top on every route change; then jump to #faq / #cna etc. if the link had one.
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 450);
    return () => clearTimeout(t);
  }, [pathname, hash]);

  // Service + FAQPage structured data on the overview (replaces the prerendered copy).
  useEffect(() => {
    document.getElementById(STAFFING_SCHEMA_ID)?.remove();
    if (pathname !== "/facility-staffing") return;
    const url = "https://mintexcare.com/facility-staffing";
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = STAFFING_SCHEMA_ID;
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Service",
          "@id": `${url}#service`,
          "name": "Healthcare Facility Staffing",
          "serviceType": "Healthcare staffing (HHA, CNA, LPN, RN)",
          "description": "Screened home health aides, CNAs, LPNs and RNs for skilled nursing, assisted living, rehab and long-term care facilities in New Jersey.",
          "url": url,
          "provider": { "@id": "https://mintexcare.com/#organization" },
          "areaServed": { "@type": "State", "name": "New Jersey" },
          "audience": { "@type": "BusinessAudience", "audienceType": "Healthcare facilities" },
        },
        {
          "@type": "FAQPage",
          "@id": `${url}#faq`,
          "mainEntity": STAFFING_FAQS.map(f => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })),
        },
      ],
    });
    document.head.appendChild(script);
    return () => { document.getElementById(STAFFING_SCHEMA_ID)?.remove(); };
  }, [pathname]);

  return (
    <>
      <Header />
      <main className="theme-el overflow-x-clip">
        {pathname === "/facility-staffing/roles" ? <Roles tel={tel} phone={phone} />
          : pathname === REQUEST_PATH ? <RequestStaff tel={tel} phone={phone} />
          : <Overview tel={tel} phone={phone} />}
      </main>
      <Footer />
      <ScrollToTop />
      <WhatsAppButton />
      <AccessibilityButton />
    </>
  );
};

export default FacilityStaffing;
