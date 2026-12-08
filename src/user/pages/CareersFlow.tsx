import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import { useEffect, useMemo, type ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { JobsSection } from "@/components/jobs/JobsSection";
import { ApplicationForm, GENERAL_APPLICATION } from "@/components/careers/ApplicationForm";
import { benefitsData } from "@/components/benefits/BenefitsData";
import { useAdmin } from "@/contexts/AdminContext";
import { applyPageMeta } from "@/hooks/usePageTitle";
import { formatPay } from "@/types/job";
import { activeJobsWithSlugs, applyUrl, jobPostingSchema, jobUrl, positionToJob, ORIGINAL_POSTING_DATE } from "@/data/careers";
import {
  ArrowRight, Phone, Briefcase, MapPin, Clock, DollarSign, CalendarDays, Check, FileText, PhoneCall,
  ClipboardCheck, Heart, Search, ChevronRight, Loader2, Users, Home,
} from "lucide-react";
import {
  Badge, TwoTone, SectionHead, PillLink, SoftPill, CallPill, Crumbs,
  CARD, CARD_HOVER, ICON_CIRCLE, DIVIDE, LINE, TEXT_INK, TEXT_MUTED, HERO_BG,
} from "@/components/site/ui";

// /careers/jobs, /careers/jobs/{slug}, /careers/apply and /careers/thank-you share this chunk.

const HIRING_STEPS = [
  { icon: FileText,       label: "Submit your application" },
  { icon: PhoneCall,      label: "Initial phone screen" },
  { icon: ClipboardCheck, label: "In-person interview" },
  { icon: Heart,          label: "Welcome to MintexCare" },
];

const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

/* ════════════════════════════════════════════
   SHARED PIECES
   ════════════════════════════════════════════ */

/** Page-top label as a pill badge, icon kept. */
const Pill = ({ icon: Icon, children }: { icon: typeof Briefcase; children: ReactNode }) => (
  <Badge><Icon className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />{children}</Badge>
);

/** Two-tone split of a dynamic title: last word bold blue, the rest light navy. */
const splitTitle = (t: string) => {
  const words = t.trim().split(/\s+/);
  return words.length > 1
    ? { light: words.slice(0, -1).join(" "), bold: words[words.length - 1] }
    : { light: "", bold: t };
};

/** Same look as the approved Apply panel on /careers: mist blue, blue numbered timeline, blue phone. Icons kept. */
const HiringStepsCard = ({ tel, phone }: { tel: string; phone: string }) => (
  <div className="rounded-3xl p-7 bg-accent">
    <span className="grid place-items-center h-12 w-12 rounded-full bg-[#FFFFFF] dark:bg-[#1B1F25] text-primary mb-5">
      <Briefcase className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
    </span>
    <h3 className={`text-xl font-bold ${TEXT_INK} mb-5 leading-snug`}>Our hiring process</h3>
    <ol className="mb-7">
      {HIRING_STEPS.map(({ icon: I, label }, i) => {
        const last = i === HIRING_STEPS.length - 1;
        return (
          <li key={label} className="flex gap-3.5">
            <div className="flex flex-col items-center">
              <span className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold bg-primary text-primary-foreground">{i + 1}</span>
              {!last && <span aria-hidden="true" className="w-px flex-1 min-h-[14px] bg-primary/30 my-1" />}
            </div>
            <span className={`flex items-center gap-2 text-sm font-semibold ${TEXT_INK} pt-1 ${last ? "" : "pb-3"}`}>
              <I className="w-4 h-4 shrink-0 text-primary" aria-hidden="true" /> {label}
            </span>
          </li>
        );
      })}
    </ol>
    <div className="pt-5 border-t border-primary/15">
      <p className={`${TEXT_MUTED} text-xs mb-1.5 flex items-center gap-1.5`}><Phone className="h-3 w-3" aria-hidden="true" />Questions? Call our hiring team</p>
      <a href={`tel:+1${tel}`} className="text-xl font-bold text-primary hover:underline underline-offset-4">{phone}</a>
    </div>
  </div>
);

/* ════════════════════════════════════════════
   /careers/jobs — Open Positions
   ════════════════════════════════════════════ */

const OpenPositions = () => {
  const { jobPositions, jobsLoaded } = useAdmin();
  const count = jobPositions.filter(p => p.active).length;

  return (
    <>
      <section className={`pt-32 md:pt-40 pb-10 md:pb-14 ${HERO_BG}`}>
        <div className="container mx-auto px-6 md:px-10">
          <div className="max-w-3xl">
            <Crumbs items={[{ label: "Home", to: "/" }, { label: "Careers", to: "/careers" }, { label: "Open Positions" }]} />
            <Pill icon={Briefcase}>Now hiring</Pill>
            <TwoTone as="h1" size="hero" breakLine light={<>Caregiver &amp; nursing</>} bold="jobs in New Jersey" className="mb-5" />
            <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed mb-8 max-w-[600px]`}>
              Join a team that treats caregivers with respect. See our current openings for home health aides,
              CNAs, nurses and caregivers, and apply online in a few minutes.
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <PillLink to="/careers/apply">Apply Online</PillLink>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-8">
              <span className={`flex items-center gap-2 text-sm font-semibold ${TEXT_INK}`}>
                <Briefcase className="h-4 w-4 text-primary" />
                {jobsLoaded ? <><strong>{count}</strong> open {count === 1 ? "position" : "positions"}</> : "Loading openings…"}
              </span>
              <span className={`flex items-center gap-2 text-sm font-semibold ${TEXT_INK}`}>
                <MapPin className="h-4 w-4 text-primary" /> Edison office · Clients across NJ
              </span>
            </div>
          </div>
        </div>
      </section>

      <JobsSection title="Current openings" subtitle="Search by role or filter by schedule, then open a job to see the details" />

      {/* Why join */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 md:mb-10">
            <SectionHead badge="Why MintexCare" light="What you" bold="can expect" className="" />
            <SoftPill to="/careers" className="self-start md:self-auto">Why work with us</SoftPill>
          </div>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {benefitsData.map(({ id, icon: I, title, description }) => (
              <li key={id} className={`rounded-2xl ${CARD} p-5 md:p-6`}>
                <span className={`${ICON_CIRCLE} h-11 w-11 mb-4`}>
                  <I className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <p className={`font-bold ${TEXT_INK} mb-1.5`}>{title}</p>
                <p className={`text-sm ${TEXT_MUTED} leading-relaxed`}>{description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
};

/* ════════════════════════════════════════════
   /careers/jobs/{slug} — Job Detail
   ════════════════════════════════════════════ */

const JOB_SCHEMA_ID = "job-schema";

const JobDetail = ({ tel, phone }: { tel: string; phone: string }) => {
  const { slug = "" } = useParams();
  const { jobPositions, jobsLoaded } = useAdmin();
  const jobs = useMemo(() => activeJobsWithSlugs(jobPositions), [jobPositions]);
  const match = jobs.find(j => j.slug === slug);
  const others = jobs.filter(j => j.slug !== slug).slice(0, 3);
  const canonical = `https://mintexcare.com${jobUrl(slug)}`;
  const crumbs = [
    { name: "Careers", url: "https://mintexcare.com/careers" },
    { name: "Open Positions", url: "https://mintexcare.com/careers/jobs" },
  ];

  // Tags + JobPosting come from live Admin data. A closed or unknown job is kept out of search results.
  useEffect(() => {
    document.getElementById(JOB_SCHEMA_ID)?.remove();
    if (!jobsLoaded) return;
    if (!match) {
      applyPageMeta({
        title: "Position No Longer Open | MintexCare Careers",
        description: "This position is no longer open. See current caregiver and nursing jobs at MintexCare.",
        canonical, crumb: "Position closed", parent: crumbs, noindex: true,
      });
      return;
    }
    const p = match.position;
    applyPageMeta({
      title: `${p.title} Job in New Jersey | MintexCare Careers`,
      description: `${p.description.slice(0, 150).trim()}${p.description.length > 150 ? "…" : ""}`,
      canonical, crumb: p.title, parent: crumbs,
    });
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = JOB_SCHEMA_ID;
    script.textContent = JSON.stringify(jobPostingSchema(p, match.slug));
    document.head.appendChild(script);
    return () => { document.getElementById(JOB_SCHEMA_ID)?.remove(); };
    // crumbs is static
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobsLoaded, match, canonical]);

  if (!jobsLoaded) {
    return (
      <section className="pt-40 pb-32 min-h-[70svh] flex items-center justify-center">
        <p className={`flex items-center gap-3 ${TEXT_MUTED}`}><Loader2 className="h-5 w-5 animate-spin text-primary" /> Loading job details…</p>
      </section>
    );
  }

  if (!match) {
    return (
      <section className={`pt-32 md:pt-40 pb-16 md:pb-20 min-h-[70svh] ${HERO_BG}`}>
        <div className="container mx-auto px-6 md:px-10 max-w-3xl text-center">
          <div className={`${ICON_CIRCLE} w-20 h-20 mx-auto mb-6`}>
            <Search className="w-9 h-9" strokeWidth={1.75} />
          </div>
          <TwoTone as="h1" size="section" light="This position is" bold="no longer open" className="mb-4" />
          <p className={`${TEXT_MUTED} mb-8 max-w-md mx-auto leading-relaxed`}>
            It may have been filled or removed. Take a look at our current openings, or send a general application
            and we'll contact you when a matching role opens.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-3 justify-center">
            <PillLink to="/careers/jobs">See open positions</PillLink>
            <SoftPill to={applyUrl()}>General application</SoftPill>
          </div>
        </div>
      </section>
    );
  }

  const p = match.position;
  const job = positionToJob(p);
  const pay = job.salaryRange ? formatPay(job.salaryRange) : null;
  const posted = formatDate(p.postedAt ?? ORIGINAL_POSTING_DATE);
  const facts = [
    { icon: Clock,        label: "Schedule", value: p.type },
    { icon: MapPin,       label: "Location", value: "Clients' homes across NJ · Edison office" },
    ...(pay ? [{ icon: DollarSign, label: "Pay", value: pay }] : []),
    { icon: CalendarDays, label: "Posted",   value: posted },
  ];

  return (
    <>
      {/* HERO */}
      <section className={`pt-32 md:pt-40 pb-10 md:pb-14 ${HERO_BG}`}>
        <div className="container mx-auto px-6 md:px-10">
          <div className="max-w-4xl">
            <Crumbs items={[{ label: "Home", to: "/" }, { label: "Careers", to: "/careers" }, { label: "Open Positions", to: "/careers/jobs" }, { label: p.title }]} />
            <div className="flex flex-wrap gap-2 mb-5">
              <Badge className=""><Clock className="h-3.5 w-3.5 mr-1.5" aria-hidden="true" /> {p.type}</Badge>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold ${CARD} ${TEXT_INK}`}>
                <MapPin className="h-3.5 w-3.5 text-primary" /> New Jersey
              </span>
              {pay && (
                <span className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold ${CARD} ${TEXT_INK}`}>
                  <DollarSign className="h-3.5 w-3.5 text-primary" /> {pay}
                </span>
              )}
            </div>
            <TwoTone as="h1" size="hero" light={splitTitle(p.title).light} bold={splitTitle(p.title).bold} className="mb-4" />
            <p className={`${TEXT_MUTED} text-base md:text-[17px] mb-8`}>MintexCare · Posted {posted}</p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <PillLink to={applyUrl(match.slug)}>Apply for this job</PillLink>
              <CallPill tel={tel}>Call {phone}</CallPill>
            </div>
          </div>
        </div>
      </section>

      {/* BODY */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[1fr_360px] gap-5 xl:gap-8 items-start">
            <div className="space-y-4 min-w-0">
              {/* One white document panel with the three parts split by hairlines */}
              <div className={`rounded-3xl ${CARD} divide-y ${DIVIDE}`}>
                <article className="p-6 md:p-9">
                  <h2 className={`text-xl md:text-2xl font-bold ${TEXT_INK} mb-4`}>About the role</h2>
                  <p className={`${TEXT_MUTED} leading-relaxed whitespace-pre-line`}>{p.description}</p>
                </article>
                <article className="p-6 md:p-9">
                  <h2 className={`text-xl md:text-2xl font-bold ${TEXT_INK} mb-5`}>Requirements</h2>
                  <ul className="space-y-3">
                    {job.requirements.map(r => (
                      <li key={r} className={`flex items-start gap-3 ${TEXT_INK} leading-relaxed`}>
                        <Check className="h-4 w-4 text-primary shrink-0 mt-1" strokeWidth={2.5} aria-hidden="true" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </article>
                <article className="p-6 md:p-9">
                  <h2 className={`text-xl md:text-2xl font-bold ${TEXT_INK} mb-6`}>Why work at MintexCare</h2>
                  <div className="grid sm:grid-cols-2 gap-5">
                    {benefitsData.map(({ id, icon: I, title, description }) => (
                      <div key={id} className="flex gap-3.5">
                        <span className={`${ICON_CIRCLE} h-10 w-10`}>
                          <I className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                        </span>
                        <div>
                          <p className={`font-bold ${TEXT_INK} text-sm`}>{title}</p>
                          <p className={`text-sm ${TEXT_MUTED} leading-relaxed`}>{description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              </div>
            </div>

            {/* Sticky summary */}
            <aside className="space-y-4 lg:sticky lg:top-32">
              <div className={`rounded-3xl ${CARD} p-6`}>
                <p className={`text-sm font-semibold ${TEXT_MUTED} mb-1`}>Job summary</p>
                <p className={`text-lg font-bold ${TEXT_INK} mb-4 leading-snug`}>{p.title}</p>
                <dl className={`mb-6 border-t ${LINE} divide-y ${DIVIDE}`}>
                  {facts.map(({ icon: I, label, value }) => (
                    <div key={label} className="flex items-center gap-3 py-3">
                      <span className={`${ICON_CIRCLE} h-9 w-9`}><I className="w-4 h-4" aria-hidden="true" /></span>
                      <div>
                        <dt className={`text-sm ${TEXT_MUTED}`}>{label}</dt>
                        <dd className={`text-sm font-semibold ${TEXT_INK}`}>{value}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
                <PillLink to={applyUrl(match.slug)} className="w-full justify-between">Apply for this job</PillLink>
                <p className={`text-center text-xs ${TEXT_MUTED} mt-3`}>Takes a few minutes · resume optional</p>
              </div>
              <HiringStepsCard tel={tel} phone={phone} />
            </aside>
          </div>
        </div>
      </section>

      {/* OTHER OPENINGS */}
      {others.length > 0 && (
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-6 md:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 md:mb-10">
              <SectionHead light="Other open" bold="positions" className="" />
              <SoftPill to="/careers/jobs" className="self-start md:self-auto">All open positions</SoftPill>
            </div>
            {/* Job cards (clickable listings): white cards, blue border on hover */}
            <div className="grid md:grid-cols-3 gap-4 md:gap-5">
              {others.map(({ position: o, slug: s }) => (
                <Link key={s} to={jobUrl(s)}
                  className={`group h-full flex flex-col rounded-2xl ${CARD} ${CARD_HOVER} p-5 md:p-6
                              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}>
                  <span className="self-start text-xs font-semibold bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)] text-primary rounded-full px-3 py-1 mb-4">{o.type}</span>
                  <span className={`text-base md:text-[17px] font-bold ${TEXT_INK} mb-1.5 transition-colors group-hover:text-primary`}>{o.title}</span>
                  <span className={`text-sm ${TEXT_MUTED} leading-relaxed line-clamp-3 flex-1`}>{o.description}</span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary mt-4">
                    View job <ChevronRight className="h-4 w-4" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
};

/* ════════════════════════════════════════════
   /careers/apply — Apply Online
   ════════════════════════════════════════════ */

const Apply = ({ tel, phone }: { tel: string; phone: string }) => {
  const [params] = useSearchParams();
  const { jobPositions, jobsLoaded } = useAdmin();
  const slug = params.get("position") ?? "";
  const preset = activeJobsWithSlugs(jobPositions).find(j => j.slug === slug)?.position.title ?? "";

  return (
    <>
      <section className={`pt-32 md:pt-40 pb-10 md:pb-14 ${HERO_BG}`}>
        <div className="container mx-auto px-6 md:px-10">
          <div className="max-w-3xl">
            <Crumbs items={[{ label: "Home", to: "/" }, { label: "Careers", to: "/careers" }, { label: "Apply Online" }]} />
            <Pill icon={FileText}>Apply online</Pill>
            <TwoTone as="h1" size="hero" light="Join the" bold="MintexCare team" className="mb-5" />
            <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed max-w-[600px]`}>
              {preset
                ? <>You're applying for <strong className={TEXT_INK}>{preset}</strong>. It takes a few minutes, and a resume is optional.</>
                : "Choose a position, or send a general application. It takes a few minutes, and a resume is optional."}
            </p>
          </div>
        </div>
      </section>

      <section className="pt-2 pb-16 md:pb-20">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-[1fr_340px] gap-5 lg:gap-8 items-start max-w-6xl mx-auto">
            <div className={`rounded-3xl ${CARD} p-6 sm:p-8 md:p-10`}>
              {/* Label hidden per audit: <div className="el-eyebrow mb-3">Application form</div> */}
              <div className={`mb-7 pb-6 border-b ${LINE}`}>
                <TwoTone size="small" light="Tell us about" bold="yourself" />
              </div>
              {/* Wait for the live job list so a ?position= link selects the right job. */}
              {jobsLoaded
                ? <ApplicationForm key={preset} initialPosition={preset} idPrefix="apply" />
                : <p className={`flex items-center gap-3 ${TEXT_MUTED} py-10`}><Loader2 className="h-5 w-5 animate-spin text-primary" /> Loading positions…</p>}
            </div>
            <aside className="space-y-4 lg:sticky lg:top-32">
              <HiringStepsCard tel={tel} phone={phone} />
              <Link to="/careers/jobs" className={`group flex items-center justify-between gap-3 rounded-2xl ${CARD} ${CARD_HOVER} pl-5 pr-2 py-2 text-sm font-semibold ${TEXT_INK}`}>
                <span className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-primary" /> See all open positions</span>
                <span className={`${ICON_CIRCLE} h-9 w-9`}><ArrowRight className="h-4 w-4" /></span>
              </Link>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
};

/* ════════════════════════════════════════════
   /careers/thank-you — Application received
   ════════════════════════════════════════════ */

const Thanks = ({ tel, phone }: { tel: string; phone: string }) => {
  const { state } = useLocation() as { state: { name?: string; position?: string } | null };
  const position = state?.position && state.position !== GENERAL_APPLICATION ? state.position : null;

  return (
    <section className={`pt-32 md:pt-40 pb-16 md:pb-20 min-h-[80svh] ${HERO_BG}`}>
      <div className="container mx-auto px-6 md:px-10">
        <div className="max-w-2xl mx-auto">
          <div className={`rounded-3xl ${CARD} text-center px-6 sm:px-12 py-12 sm:py-14`}>
            <div className="w-24 h-24 rounded-full mx-auto mb-7 flex items-center justify-center bg-primary">
              <Check className="w-11 h-11 text-white" strokeWidth={3} />
            </div>
            <Badge className="mb-4">Thank you{state?.name ? `, ${state.name}` : ""}</Badge>
            <TwoTone as="h1" size="section" light="Application" bold="received" className="mb-4" />
            <p className={`${TEXT_MUTED} leading-relaxed mb-8 max-w-md mx-auto`}>
              {position ? <>Thanks for applying for <strong className={TEXT_INK}>{position}</strong>. </> : "Thanks for applying. "}
              Our hiring team reviews every application and responds within 3–5 business days.
            </p>

            <div className="text-left rounded-2xl bg-accent p-5 sm:p-6 mb-8">
              <p className={`text-sm font-semibold ${TEXT_MUTED} mb-4`}>What happens next</p>
              <ol className="grid sm:grid-cols-3 gap-4">
                {HIRING_STEPS.slice(1).map(({ icon: I, label }, i) => (
                  <li key={label} className="flex sm:flex-col items-center sm:items-start gap-3">
                    <span className="grid place-items-center h-10 w-10 rounded-full bg-[#FFFFFF] dark:bg-[#1B1F25] text-primary shrink-0">
                      <I className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className={`text-sm font-semibold ${TEXT_INK}`}><span className="text-primary">{i + 1}.</span> {label}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 justify-center">
              <PillLink to="/careers/jobs"><span className="inline-flex items-center gap-2"><Users className="h-4 w-4" /> See other openings</span></PillLink>
              <SoftPill to="/"><span className="inline-flex items-center gap-2"><Home className="h-4 w-4 text-primary" /> Back to home</span></SoftPill>
            </div>
            <p className={`text-sm ${TEXT_MUTED} mt-8`}>
              Questions about your application? Call <a href={`tel:+1${tel}`} className="font-bold text-primary underline-offset-4 hover:underline">{phone}</a>.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ════════════════════════════════════════════
   PAGE
   ════════════════════════════════════════════ */

const CareersFlow = () => {
  const { pathname } = useLocation();
  const { contactInfo } = useAdmin();
  const tel = contactInfo.phone.replace(/[^\d+]/g, "");
  const phone = contactInfo.phone;

  return (
    <>
      <Header />
      <main className="theme-el overflow-x-clip">
        {pathname === "/careers/jobs" ? <OpenPositions />
          : pathname === "/careers/apply" ? <Apply tel={tel} phone={phone} />
          : pathname === "/careers/thank-you" ? <Thanks tel={tel} phone={phone} />
          : <JobDetail tel={tel} phone={phone} />}
      </main>
      <Footer />
      <ScrollToTop />
      <WhatsAppButton />
      <AccessibilityButton />
    </>
  );
};

export default CareersFlow;
