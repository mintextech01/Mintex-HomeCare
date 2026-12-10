import { OFFICE_HOURS } from "@/config/contact";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Phone, Mail, MapPin, Clock, Send, ArrowRight, MessageCircle, ShieldCheck, ChevronDown } from "lucide-react";
import {
  Badge, TwoTone, SectionHead, Crumbs, CtaPanel,
  CARD, ICON_CIRCLE, DIVIDE, TEXT_INK, TEXT_MUTED, HERO_BG, HERO_PANEL,
} from "@/components/site/ui";
import { useAdmin } from "@/contexts/AdminContext";
import { useToast } from "@/hooks/use-toast";
import { useSpamGuard } from "@/hooks/useSpamGuard";
import { CONTACT_SERVICE_OPTIONS } from "@/data/serviceIndex";
import { trackLead, type LeadSource } from "@/lib/leads";
import { useNavigate } from "react-router-dom";

const serviceOptions = CONTACT_SERVICE_OPTIONS;
const WHO_OPTIONS = ["Myself", "My parent", "My spouse or partner", "Another family member", "Someone else"];
const LABEL = `block text-sm font-semibold mb-1.5 ${TEXT_INK}`;

const faqs = [
  { q: "What areas do you serve?",               a: "We serve all 21 New Jersey counties, from Bergen, Sussex and Warren in the north to Camden, Atlantic and Cape May in the south. See our Areas We Serve page to find your town." },
  { q: "How do I get started with home care?",   a: "Call us or fill out the contact form. We reply within 24 hours and arrange a free in-home assessment." },
  { q: "Are your caregivers licensed and insured?", a: "MintexCare is licensed by the State of New Jersey, bonded and insured. Our caregivers are certified and background-checked, and our nurses are licensed." },
  { q: "Do you accept insurance?",               a: "We're private pay: you can pay by check, credit or debit card, bank transfer (ACH), Zelle or cash. If you have insurance or other benefits, tell us during your free consultation and we'll talk through your situation honestly." },
  { q: "Can I choose my caregiver?",             a: "We carefully match caregivers with clients based on needs, personality, and preferences. Your input is always valued." },
  { q: "What if I need to change my care plan?", a: "Care plans are flexible and can be adjusted anytime as your loved one's needs evolve." },
];

const trustBadges = [
  { icon: ShieldCheck, label: "Licensed & Insured" },
  { icon: MapPin,      label: "Edison, NJ Office" },
  { icon: Clock,       label: "Mon–Fri, 9–5" },
  { icon: MessageCircle, label: "Reply in 24 h" },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": faqs.map(({ q, a }) => ({
    "@type": "Question",
    "name": q,
    "acceptedAnswer": { "@type": "Answer", "text": a },
  })),
};

const Contact = () => {
  useEffect(() => {
    // Replace (not duplicate) the copy already present in the prerendered HTML.
    document.getElementById("faq-schema")?.remove();
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "faq-schema";
    script.textContent = JSON.stringify(faqSchema);
    document.head.appendChild(script);
    return () => { document.getElementById("faq-schema")?.remove(); };
  }, []);

  const { addSubmission, contactInfo } = useAdmin();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", who: "", service: "", message: "" });
  const spamGuard = useSpamGuard();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (spamGuard.isSpam()) {
      navigate("/thank-you", { state: { source: "contact" satisfies LeadSource } });
      return;
    }
    if (!form.name || !form.email || !form.phone) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast({ title: "Please enter a valid email address", variant: "destructive" });
      return;
    }
    if (!/^[\d\s\-\+\(\)]{7,}$/.test(form.phone)) {
      toast({ title: "Please enter a valid phone number", variant: "destructive" });
      return;
    }
    try {
      const { who, ...rest } = form;
      await addSubmission({ ...rest, message: who ? `Care is for: ${who}\n${form.message}`.trim() : form.message, type: "contact" });
      trackLead("contact", { care_type: form.service });
      spamGuard.reset();
      navigate("/thank-you", { state: { source: "contact" satisfies LeadSource, name: form.name.trim().split(" ")[0] } });
    } catch {
      toast({ title: "Submission failed", description: "Please try again.", variant: "destructive" });
    }
  };

  const phoneLink = contactInfo.phone.replace(/[^\d+]/g, "");
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(contactInfo.address)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const inputCls = "font-sans h-12 rounded-xl border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)] bg-[#F6F9FD] dark:bg-[rgba(255,255,255,0.04)]";


  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <Header />

      {/* overflow-x-clip (not hidden) so the sticky FAQ heading works */}
      <main className="theme-el overflow-x-clip">

        {/* ════════════════════════════════════════
            HERO — badge, two-tone title, trust pills; Quick Contact card on the right
            ════════════════════════════════════════ */}
        <section className={`pt-32 md:pt-40 pb-8 md:pb-10 ${HERO_BG}`}>
          <div className="container mx-auto px-6 md:px-10">
            <div className="grid lg:grid-cols-2 gap-10 xl:gap-12 items-center">

              {/* LEFT — heading + badges */}
              <div>
                <Crumbs items={[{ label: "Home", to: "/" }, { label: "Contact" }]} />
                <Badge>We're here for you</Badge>

                <TwoTone as="h1" size="hero" breakLine light="Contact our" bold="Edison team" className="mb-5" />

                <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed mb-8 max-w-[480px]`}>
                  Compassionate care starts with a conversation. Call, message, email or stop by. We reply within 24 hours, and the advice is free whether or not you choose us.
                </p>

                <div className="flex flex-wrap gap-2.5">
                  {trustBadges.map(({ icon: Icon, label }) => (
                    <div key={label} className={`flex items-center gap-2 rounded-full px-4 py-2 ${CARD}`}>
                      <Icon className="h-4 w-4 text-primary" />
                      <span className={`text-sm font-semibold ${TEXT_INK}`}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* RIGHT — Quick Contact: white card, details split by thin lines, icons in mist circles */}
              <div className="w-full">
                <div className={`${HERO_PANEL} p-6 sm:p-8`}>
                  <h2 className={`font-bold text-xl ${TEXT_INK} mb-3`}>Quick Contact</h2>

                  <ul className={`divide-y ${DIVIDE}`}>
                    <li>
                      <a href={`tel:+1${phoneLink}`} className="flex items-center gap-4 py-4 group">
                        <span className={`${ICON_CIRCLE} h-11 w-11`}><Phone className="h-5 w-5" aria-hidden="true" /></span>
                        <div>
                          <p className={`${TEXT_MUTED} text-sm`}>Phone</p>
                          <p className="font-bold text-primary">{contactInfo.phone}</p>
                          <p className={`${TEXT_MUTED} text-xs mt-0.5`}>Fax: {contactInfo.fax}</p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-primary/40 ml-auto transition-colors group-hover:text-primary" />
                      </a>
                    </li>

                    <li>
                      <a href={`mailto:${contactInfo.email}`} className="flex items-center gap-4 py-4 group">
                        <span className={`${ICON_CIRCLE} h-11 w-11`}><Mail className="h-5 w-5" aria-hidden="true" /></span>
                        <div className="min-w-0">
                          <p className={`${TEXT_MUTED} text-sm`}>Email</p>
                          <p className={`font-semibold ${TEXT_INK} break-all group-hover:text-primary transition-colors`}>{contactInfo.email}</p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-primary/40 ml-auto transition-colors group-hover:text-primary shrink-0" />
                      </a>
                    </li>

                    <li>
                      <div className="flex items-start gap-4 py-4">
                        <span className={`${ICON_CIRCLE} h-11 w-11`}><MapPin className="h-5 w-5" aria-hidden="true" /></span>
                        <div>
                          <p className={`${TEXT_MUTED} text-sm`}>Address</p>
                          <p className={`font-semibold ${TEXT_INK} leading-relaxed`}>{contactInfo.address}</p>
                        </div>
                      </div>
                    </li>

                    <li>
                      <div className="flex items-center gap-4 pt-4 pb-1">
                        <span className={`${ICON_CIRCLE} h-11 w-11`}><Clock className="h-5 w-5" aria-hidden="true" /></span>
                        <div>
                          <p className={`${TEXT_MUTED} text-sm`}>Hours</p>
                          <p className={`font-semibold ${TEXT_INK}`}>{OFFICE_HOURS}</p>
                        </div>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            FORM + MAP — two calm white cards side by side
            ════════════════════════════════════════ */}
        <section className="pt-4 pb-12 md:pt-6 md:pb-16">
          <div className="container mx-auto px-6 md:px-10">
            <div className="grid lg:grid-cols-[1.25fr_1fr] gap-5 items-stretch">

              {/* ── Contact Form: one white card, soft inputs, normal-size pill button ── */}
              <div className={`${HERO_PANEL} p-6 md:p-9 h-full`}>
                <TwoTone light="How can we" bold="help you?" size="small" className="mb-2" />
                <p className={`${TEXT_MUTED} text-[15px] mb-7`}>
                  Fill out the form and a care specialist will contact you shortly.
                </p>

                <form onSubmit={handleSubmit} className="relative space-y-4">
                  {spamGuard.honeypotField}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="c-name" className={LABEL}>Your name *</label>
                      <Input id="c-name" autoComplete="name" value={form.name}
                        onChange={e => setForm({ ...form, name: e.target.value })} required className={inputCls} />
                    </div>
                    <div>
                      <label htmlFor="c-phone" className={LABEL}>Phone *</label>
                      <Input id="c-phone" type="tel" autoComplete="tel" value={form.phone}
                        onChange={e => setForm({ ...form, phone: e.target.value })} required className={inputCls} />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="c-email" className={LABEL}>Email *</label>
                    <Input id="c-email" type="email" autoComplete="email" value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })} required className={inputCls} />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="c-who" className={LABEL}>Who needs care?</label>
                      <Select value={form.who} onValueChange={v => setForm({ ...form, who: v })}>
                        <SelectTrigger id="c-who" className={inputCls}><SelectValue placeholder="Choose one" /></SelectTrigger>
                        <SelectContent>
                          {WHO_OPTIONS.map(o => <SelectItem key={o} value={o} className="font-sans">{o}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label htmlFor="c-service" className={LABEL}>Service needed</label>
                      <Select value={form.service} onValueChange={v => setForm({ ...form, service: v })}>
                        <SelectTrigger id="c-service" className={inputCls}><SelectValue placeholder="Choose a service" /></SelectTrigger>
                        <SelectContent>
                          {serviceOptions.map(s => (
                            <SelectItem key={s} value={s} className="font-sans">{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="c-message" className={LABEL}>Message</label>
                    <Textarea id="c-message" value={form.message}
                      onChange={e => setForm({ ...form, message: e.target.value })} rows={5}
                      className="font-sans rounded-xl border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)] bg-[#F6F9FD] dark:bg-[rgba(255,255,255,0.04)] resize-none" />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
                    <button type="submit"
                      className="group inline-flex items-center justify-center gap-3 min-h-12 rounded-full bg-primary pl-6 pr-2 py-2 text-[15px] font-semibold text-white shadow-lg transition-colors hover:bg-[#173F75]">
                      Send message
                      <span className="grid place-items-center h-9 w-9 rounded-full bg-[#FFFFFF] text-primary"><Send className="h-4 w-4" /></span>
                    </button>
                    <p className={`text-xs ${TEXT_MUTED}`}>
                      Your details stay confidential.
                    </p>
                  </div>
                </form>
              </div>

              {/* ── Map card: the four facts on top, the map filling the rest ── */}
              <div className={`${HERO_PANEL} p-2 flex flex-col`}>
                <ul className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 px-3 pt-3 pb-4 gap-y-3">
                  {[
                    { val: "24h", label: "Response Time" },
                    { val: "Mon–Fri", label: "Office hours, 9–5" },
                    { val: "500+", label: "Families Served" },
                    { val: "NJ", label: "Licensed agency" },
                  ].map(stat => (
                    <li key={stat.label} className="px-2">
                      <p className="text-xl font-bold text-primary leading-none">{stat.val}</p>
                      <p className={`text-xs ${TEXT_MUTED} leading-tight mt-1.5`}>{stat.label}</p>
                    </li>
                  ))}
                </ul>
                <div className="flex-1 rounded-[18px] overflow-hidden" style={{ minHeight: 280 }}>
                  <iframe
                    title="MintexCare Location"
                    src={mapSrc}
                    width="100%"
                    height="100%"
                    style={{ border: 0, minHeight: 280, display: "block" }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            FAQ — heading left (sticky), questions as white cards right (same as the service pages)
            ════════════════════════════════════════ */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-6 md:px-10 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] gap-8 lg:gap-16 items-start">
            <div className="lg:sticky lg:top-32">
              <SectionHead
                badge="Got questions?"
                light="Frequently asked"
                bold="questions"
                intro="Can't find what you're looking for? Feel free to reach out — we're happy to help."
                className="mb-0"
              />
            </div>

            <div className="space-y-3">
              {faqs.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={f.q} className={`rounded-2xl ${CARD} ${open ? "border-primary/40" : ""} transition-colors`}>
                    <button type="button" onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open} aria-controls={`cfaq-${i}`}
                      className="w-full flex items-center gap-4 text-left px-5 py-4 md:px-6 md:py-5 group">
                      <span className={`flex-1 text-base md:text-[17px] font-semibold leading-snug transition-colors ${open ? "text-primary" : `${TEXT_INK} group-hover:text-primary`}`}>{f.q}</span>
                      <span className={`${ICON_CIRCLE} h-8 w-8`}>
                        <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                      </span>
                    </button>
                    {/* Answer stays in the HTML when closed so search engines can read it. */}
                    <div id={`cfaq-${i}`} className="grid transition-all duration-300 ease-out" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
                      <div className="overflow-hidden">
                        <p className={`${TEXT_MUTED} leading-relaxed px-5 md:px-6 pb-5 pr-14`}>{f.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            BOTTOM CTA — the shared mist-blue panel
            ════════════════════════════════════════ */}
        <section className="pt-4 pb-16 md:pb-24">
          <div className="container mx-auto px-6 md:px-10">
            <CtaPanel
              light="Our care specialists"
              bold="are ready."
              text="Call, email, or stop by — we're always happy to talk through your care options."
              ctaTo="/free-consultation"
              ctaLabel="Free Consultation"
              tel={phoneLink}
              phone={contactInfo.phone}
              extra={<a href={`mailto:${contactInfo.email}`} className="inline-flex items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">
                <Mail className="h-4 w-4" /> Email Us</a>}
            />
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

export default Contact;
