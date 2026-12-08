import { WHATSAPP_URL } from "@/config/contact";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useState, type ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAdmin } from "@/contexts/AdminContext";
import { useSpamGuard } from "@/hooks/useSpamGuard";
import { useToast } from "@/hooks/use-toast";
import { SERVICE_INDEX, serviceBySlug } from "@/data/serviceIndex";
import { trackLead, type LeadSource } from "@/lib/leads";
import {
  ArrowRight, Phone, MessageCircle, Check, ShieldCheck, Clock, Award, Send, Loader2, Lock,
  PhoneCall, ClipboardList, UserCheck, HeartPulse, CalendarCheck, Home, MapPin, Stethoscope,
} from "lucide-react";
import {
  Badge, TwoTone, SectionHead, Crumbs,
  CARD, CARD_HOVER, ICON_CIRCLE, LINE, TEXT_INK, TEXT_MUTED, HERO_BG, PHOTO_SHADOW,
} from "@/components/site/ui";

// /free-consultation (the primary lead form) and /thank-you (shown after any lead form) share this chunk.
// Shared kit design: white cards, soft inputs, pill buttons, mist icon circles. No motion, no grey bands.

/** Blue pill button classes (same as the kit's PillLink), for <a>/<button>. */
const PILL_BTN = `group inline-flex items-center justify-center gap-3 min-h-12 rounded-full bg-primary pl-6 pr-2 py-2
                  text-[15px] font-semibold text-white shadow-lg transition-colors hover:bg-[#173F75]
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2`;
const CHIP = "grid place-items-center h-9 w-9 rounded-full bg-[#FFFFFF] text-primary shrink-0";

const CARE_OPTIONS = [...SERVICE_INDEX.map(s => s.name), "Not sure yet"];
const BEST_TIMES = ["Morning (8am – 12pm)", "Afternoon (12pm – 5pm)", "Evening (5pm – 8pm)", "Any time"];

const NEXT_STEPS = [
  { icon: PhoneCall,     title: "We call you",          text: "A care coordinator calls at the time you chose to listen and answer your questions." },
  { icon: ClipboardList, title: "Free home assessment", text: "We visit to understand your loved one's needs, routines and home, at no cost." },
  { icon: UserCheck,     title: "Your care plan",       text: "We build a personalized plan and match a caregiver or nurse, with no obligation." },
];

const FieldLabel = ({ htmlFor, children, required = false, hint }: { htmlFor: string; children: ReactNode; required?: boolean; hint?: string }) => (
  <label htmlFor={htmlFor} className={`flex items-baseline justify-between gap-2 text-sm font-semibold ${TEXT_INK} mb-1.5`}>
    <span>{children}{required && <span className="text-primary"> *</span>}</span>
    {hint && <span className={`normal-case tracking-normal font-normal ${TEXT_MUTED}`}>{hint}</span>}
  </label>
);

/* ════════════════════════════════════════════
   /free-consultation
   ════════════════════════════════════════════ */

const EMPTY = { name: "", phone: "", email: "", zip: "", careType: "", bestTime: "", notes: "" };

const FreeConsultation = ({ tel, phone }: { tel: string; phone: string }) => {
  const { addSubmission } = useAdmin();
  const { toast } = useToast();
  const spamGuard = useSpamGuard();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // Service pages link here with ?service={slug} so the care type is already chosen.
  // Sub-pages (e.g. physical-therapy) preselect their main service, which is what the dropdown lists.
  const presetSvc = serviceBySlug(params.get("service") ?? "");
  const preset = presetSvc?.name ?? "";
  const [form, setForm] = useState({ ...EMPTY, careType: preset });
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (spamGuard.isSpam()) {
      navigate("/thank-you", { state: { source: "consultation" satisfies LeadSource } });
      return;
    }
    const name = form.name.trim(), email = form.email.trim(), phoneNum = form.phone.trim(), zip = form.zip.trim();
    if (!name || !phoneNum || !email || !zip || !form.careType) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    if (!/^[\d\s\-+()]{7,}$/.test(phoneNum)) {
      toast({ title: "Please enter a valid phone number", variant: "destructive" });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast({ title: "Please enter a valid email address", variant: "destructive" });
      return;
    }
    if (!/^\d{5}$/.test(zip)) {
      toast({ title: "Please enter a 5-digit ZIP code", variant: "destructive" });
      return;
    }

    const message = [
      "Free consultation request",
      `ZIP code: ${zip}`,
      form.bestTime && `Best time to call: ${form.bestTime}`,
      form.notes.trim() && `\nNotes:\n${form.notes.trim().slice(0, 3000)}`,
    ].filter(Boolean).join("\n");

    setSubmitting(true);
    try {
      // Saved like the contact form (type "contact") so it appears in Admin → Submissions.
      await addSubmission({
        type: "contact",
        name: name.slice(0, 100),
        email: email.slice(0, 200),
        phone: phoneNum.slice(0, 40),
        service: form.careType.slice(0, 100),
        message: message.slice(0, 5000),
      });
      trackLead("consultation", { care_type: form.careType });
      spamGuard.reset();
      navigate("/thank-you", { state: { source: "consultation" satisfies LeadSource, name: name.split(" ")[0] } });
    } catch {
      toast({ title: "Request could not be sent", description: `Please try again or call us at ${phone}.`, variant: "destructive" });
      setSubmitting(false);
    }
  };

  const inputCls = "font-sans h-12 rounded-xl bg-[#F6F9FD] dark:bg-[rgba(255,255,255,0.04)] border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]";

  return (
    <>
      <section className={`pt-32 md:pt-40 pb-10 md:pb-14 ${HERO_BG}`}>
        <div className="container mx-auto px-6 md:px-10">
          {/* Three blocks: intro, form, next steps. On phones the form comes straight after the intro;
              on desktop the form sits in the right column next to both. */}
          <div className="grid lg:grid-cols-[1fr_1.05fr] gap-x-12 xl:gap-x-16 gap-y-10 items-start">

            {/* Intro */}
            <div className="lg:pt-6 lg:col-start-1 lg:row-start-1">
              <Crumbs items={[{ label: "Home", to: "/" }, { label: "Free Consultation" }]} />
              <Badge className="mb-5 gap-1.5"><CalendarCheck className="w-3.5 h-3.5" aria-hidden="true" />Free · no obligation</Badge>
              <TwoTone as="h1" size="hero" breakLine light="Request a free" bold="care consultation" className="mb-5" />
              <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed max-w-[520px]`}>
                Tell us a little about who needs care. A MintexCare care coordinator will call you to talk through
                options, answer questions and arrange a free in-home assessment.
              </p>
            </div>

            {/* Next steps + trust */}
            <div className="row-start-3 lg:col-start-1 lg:row-start-2">
              {/* Numbered blue circles on a line (same as the service pages' "How to get started") */}
              <ol className="mb-8 max-w-[520px]">
                {NEXT_STEPS.map(({ icon: I, title, text }, i) => {
                  const last = i === NEXT_STEPS.length - 1;
                  return (
                    <li key={title} className={`flex gap-5 ${last ? "" : "pb-6"}`}>
                      <div className="flex flex-col items-center shrink-0">
                        <span className="grid place-items-center h-11 w-11 rounded-full bg-primary text-white font-bold text-base">{i + 1}</span>
                        {!last && <span aria-hidden="true" className="flex-1 w-px mt-2 bg-primary/25" />}
                      </div>
                      <div className="pt-2">
                        <p className={`flex items-center gap-2 font-bold ${TEXT_INK} text-lg mb-1`}><I className="w-4 h-4 text-primary" aria-hidden="true" /> {title}</p>
                        <p className={`text-sm ${TEXT_MUTED} leading-relaxed`}>{text}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <div className="flex flex-wrap items-center gap-2.5">
                {[
                  { icon: ShieldCheck, label: "NJ State Licensed" },
                  { icon: Award,       label: "Bonded & Insured" },
                  { icon: Clock,       label: "Office: Mon–Fri, 9–5" },
                ].map(({ icon: I, label }) => (
                  <div key={label} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${TEXT_INK} ${CARD}`}>
                    <I className="w-4 h-4 text-primary" /><span>{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* The form */}
            <div className="row-start-2 lg:col-start-2 lg:row-start-1 lg:row-span-2">
              {/* One white card: soft inputs, pill submit, "Prefer to talk now?" row at the bottom */}
              <div className={`rounded-3xl ${CARD} ${PHOTO_SHADOW} overflow-hidden`}>
                <div className="px-6 md:px-9 pt-6 md:pt-8">
                  <p className="text-sm font-semibold text-primary mb-1">Takes about 1 minute</p>
                  <TwoTone light="Tell us how we can" bold="help" size="small" />
                </div>

                <form onSubmit={handleSubmit} noValidate className="relative px-6 md:px-9 pt-6 pb-6 md:pb-8 space-y-5">
                  {spamGuard.honeypotField}
                  <div>
                    <FieldLabel htmlFor="fc-name" required>Your name</FieldLabel>
                    <Input id="fc-name" autoComplete="name" required value={form.name} onChange={set("name")} className={inputCls} />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <FieldLabel htmlFor="fc-phone" required>Phone</FieldLabel>
                      <Input id="fc-phone" type="tel" inputMode="tel" autoComplete="tel" required value={form.phone} onChange={set("phone")} className={inputCls} />
                    </div>
                    <div>
                      <FieldLabel htmlFor="fc-zip" required>ZIP code</FieldLabel>
                      <Input id="fc-zip" inputMode="numeric" autoComplete="postal-code" maxLength={5} required placeholder="e.g. 08820"
                        value={form.zip} onChange={e => setForm(f => ({ ...f, zip: e.target.value.replace(/\D/g, "").slice(0, 5) }))} className={inputCls} />
                    </div>
                  </div>
                  <div>
                    <FieldLabel htmlFor="fc-email" required hint="So we can follow up">Email</FieldLabel>
                    <Input id="fc-email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} className={inputCls} />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <FieldLabel htmlFor="fc-care" required>Type of care</FieldLabel>
                      <Select value={form.careType} onValueChange={v => setForm(f => ({ ...f, careType: v }))}>
                        <SelectTrigger id="fc-care" className={inputCls}><SelectValue placeholder="Select care type" /></SelectTrigger>
                        <SelectContent>{CARE_OPTIONS.map(o => <SelectItem key={o} value={o} className="font-sans">{o}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div>
                      <FieldLabel htmlFor="fc-time">Best time to call</FieldLabel>
                      <Select value={form.bestTime} onValueChange={v => setForm(f => ({ ...f, bestTime: v }))}>
                        <SelectTrigger id="fc-time" className={inputCls}><SelectValue placeholder="Any time" /></SelectTrigger>
                        <SelectContent>{BEST_TIMES.map(o => <SelectItem key={o} value={o} className="font-sans">{o}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <FieldLabel htmlFor="fc-notes" hint="Optional">Anything we should know?</FieldLabel>
                    <Textarea id="fc-notes" rows={3} maxLength={3000} value={form.notes} onChange={set("notes")}
                      placeholder="e.g. Mom is coming home from the hospital on Friday and needs help with bathing."
                      className="font-sans rounded-xl bg-[#F6F9FD] dark:bg-[rgba(255,255,255,0.04)] border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)] resize-none" />
                  </div>

                  <button type="submit" disabled={submitting}
                    className={`${PILL_BTN} w-full disabled:opacity-70 disabled:cursor-not-allowed`}>
                    {submitting ? "Sending…" : "Request My Free Consultation"}
                    <span className={CHIP}>
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </span>
                  </button>
                  <p className={`flex items-start justify-center gap-2 text-xs text-center ${TEXT_MUTED}`}>
                    <Lock className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                    <span>Your information is kept confidential and only used to contact you about care. See our{" "}
                      <Link to="/privacy-policy" className="underline">Privacy Policy</Link>.</span>
                  </p>
                </form>

                <div className={`border-t ${LINE} px-6 md:px-9 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm`}>
                  <span className={`font-semibold ${TEXT_INK}`}>Prefer to talk now?</span>
                  <div className="flex flex-wrap justify-center gap-2">
                    <a href={`tel:+1${tel}`} className="inline-flex items-center gap-1.5 font-semibold rounded-full px-4 py-2 bg-primary text-white whitespace-nowrap transition-colors hover:bg-[#173F75]">
                      <Phone className="h-4 w-4" /> {phone}
                    </a>
                    <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 font-semibold rounded-full px-4 py-2 ${CARD} ${TEXT_INK} transition-colors hover:border-primary/50 hover:text-primary`}>
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What we can help with */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10">
          <SectionHead badge="We can help with" light="Care for" bold="every stage" />
          {/* Service directory as small white cards with mist icon circles */}
          <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {SERVICE_INDEX.map(s => {
              const SIcon = s.icon;
              return (
                <li key={s.slug}>
                  <Link to={`/services/${s.slug}`}
                    className={`group h-full flex items-center gap-3 rounded-2xl ${CARD} ${CARD_HOVER} p-4
                                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}>
                    <span className={`${ICON_CIRCLE} h-11 w-11`}>
                      <SIcon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className={`text-sm font-semibold ${TEXT_INK} leading-snug group-hover:text-primary transition-colors`}>{s.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </>
  );
};

/* ════════════════════════════════════════════
   /thank-you
   ════════════════════════════════════════════ */

const THANKS: Record<LeadSource, { title: string; text: string }> = {
  consultation: { title: "Your request is in", text: "A care coordinator will call you soon, at the time you chose where possible, to talk through your options and arrange a free in-home assessment." },
  contact:      { title: "Message received", text: "Thank you for reaching out. A member of our team will get back to you shortly." },
  staffing:     { title: "Staffing request received", text: "Thank you. Our staffing team will contact you shortly to confirm availability and the details of your request." },
};

const ThankYou = ({ tel, phone }: { tel: string; phone: string }) => {
  const { state } = useLocation() as { state: { source?: LeadSource; name?: string } | null };
  const source: LeadSource = state?.source && THANKS[state.source] ? state.source : "contact";
  const copy = THANKS[source];
  const urgent = source === "staffing" ? "For urgent shifts" : "If you need care urgently";
  const words = copy.title.split(" ");
  const titleLight = words.slice(0, -1).join(" ");
  const titleBold = words[words.length - 1];

  return (
    <section className={`pt-32 md:pt-40 pb-16 md:pb-20 min-h-[80svh] ${HERO_BG}`}>
      <div className="container mx-auto px-6 md:px-10">
        <div className="max-w-2xl mx-auto">
          <div className={`rounded-3xl ${CARD} ${PHOTO_SHADOW} text-center px-6 sm:px-12 py-10 sm:py-12`}>
            <div className="w-20 h-20 mx-auto mb-6 rounded-full grid place-items-center bg-primary">
              <Check className="w-10 h-10 text-white" strokeWidth={3} />
            </div>
            <Badge>
              Thank you{state?.name ? `, ${state.name}` : ""}
            </Badge>
            <TwoTone as="h1" size="small" light={titleLight} bold={titleBold} className="mb-4" />
            <p className={`${TEXT_MUTED} leading-relaxed mb-8 max-w-md mx-auto`}>{copy.text}</p>

            <div className={`rounded-2xl ${CARD} p-5 mb-8 text-left flex flex-col sm:flex-row sm:items-center gap-4`}>
              <span className={`${ICON_CIRCLE} h-11 w-11`}>
                <Phone className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="flex-1">
                <p className={`font-bold ${TEXT_INK}`}>{urgent}, call us now</p>
                <p className={`text-sm ${TEXT_MUTED}`}>We're available Monday to Friday, 9 AM – 5 PM.</p>
              </div>
              <a href={`tel:+1${tel}`} className={`${PILL_BTN} whitespace-nowrap self-start sm:self-auto`}>
                {phone}
                <span className={CHIP}><Phone className="h-4 w-4" /></span>
              </a>
            </div>

            <p className={`text-sm font-semibold ${TEXT_MUTED} mb-4`}>While you wait</p>
            <div className="grid sm:grid-cols-3 gap-3">
              {(source === "staffing"
                ? [
                    { to: "/facility-staffing/roles", icon: UserCheck, label: "Roles we staff" },
                    { to: "/facility-staffing#faq", icon: ClipboardList, label: "Partner FAQ" },
                    { to: "/", icon: Home, label: "Back to home" },
                  ]
                : [
                    { to: "/services", icon: Stethoscope, label: "Our services" },
                    { to: "/areas-we-serve", icon: MapPin, label: "Areas we serve" },
                    { to: "/about", icon: HeartPulse, label: "About MintexCare" },
                  ]
              ).map(({ to, icon: I, label }) => (
                <Link key={label} to={to} className={`group flex items-center justify-center gap-2 rounded-full ${CARD} ${CARD_HOVER} px-4 py-3 text-sm font-semibold ${TEXT_INK} hover:text-primary`}>
                  <I className="h-4 w-4 text-primary" /> {label}
                  <ArrowRight className="h-3.5 w-3.5 text-primary" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ════════════════════════════════════════════
   PAGE
   ════════════════════════════════════════════ */

const Consultation = () => {
  const { pathname } = useLocation();
  const { contactInfo } = useAdmin();
  const tel = contactInfo.phone.replace(/[^\d+]/g, "");
  const phone = contactInfo.phone;

  // The thank-you page should open at the top, even after a smooth-scrolled form.
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <>
      <Header />
      <main className="theme-el overflow-x-clip">
        {pathname === "/thank-you" ? <ThankYou tel={tel} phone={phone} /> : <FreeConsultation tel={tel} phone={phone} />}
      </main>
      <Footer />
      <ScrollToTop />
      <WhatsAppButton />
      <AccessibilityButton />
    </>
  );
};

export default Consultation;
