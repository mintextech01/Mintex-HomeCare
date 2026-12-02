import { OFFICE_HOURS } from "@/config/contact";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import AnimatedSection from "@/components/AnimatedSection";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Phone, Mail, MapPin, Clock, Send, ArrowRight, MessageCircle, ShieldCheck } from "lucide-react";
import { useAdmin } from "@/contexts/AdminContext";
import { useToast } from "@/hooks/use-toast";
import { useSpamGuard } from "@/hooks/useSpamGuard";
import { CONTACT_SERVICE_OPTIONS } from "@/data/serviceIndex";
import { trackLead, type LeadSource } from "@/lib/leads";
import { useNavigate } from "react-router-dom";

const serviceOptions = CONTACT_SERVICE_OPTIONS;

const faqs = [
  { q: "What areas do you serve?",               a: "We serve 12 New Jersey counties: Middlesex, Monmouth, Somerset, Union, Mercer, Essex, Bergen, Hudson, Passaic, Morris, Ocean and Burlington. See our Areas We Serve page to find your town." },
  { q: "How do I get started with home care?",   a: "Simply call us or fill out our contact form. We'll schedule a free in-home consultation within 24 hours." },
  { q: "Are your caregivers licensed and insured?", a: "Yes, all our caregivers are fully licensed, bonded, insured, and undergo thorough background checks." },
  { q: "Do you accept insurance?",               a: "We work with various insurance providers and can discuss payment options during your consultation." },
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
  const [form, setForm] = useState({ name: "", email: "", phone: "", service: "", message: "" });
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
      await addSubmission({ ...form, type: "contact" });
      trackLead("contact", { care_type: form.service });
      spamGuard.reset();
      navigate("/thank-you", { state: { source: "contact" satisfies LeadSource, name: form.name.trim().split(" ")[0] } });
    } catch {
      toast({ title: "Submission failed", description: "Please try again.", variant: "destructive" });
    }
  };

  const phoneLink = contactInfo.phone.replace(/[^\d+]/g, "");
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(contactInfo.address)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const inputCls = "font-sans h-12 rounded-xl border-border bg-background";

  return (
    <>
      <Header />

      {/* overflow-x-clip (not hidden) so the sticky FAQ heading works */}
      <main className="theme-el overflow-x-clip">

        {/* ════════════════════════════════════════
            HERO
            ════════════════════════════════════════ */}
        <section className="pt-36 lg:pt-44 pb-12 md:pb-14">
          <div className="container mx-auto px-6 md:px-10">
            <div className="grid lg:grid-cols-2 gap-12 items-center">

              {/* LEFT — heading + badges */}
              <AnimatedSection>
                {/* Page-top label kept; the pulsing dot removed */}
                <div className="el-eyebrow mb-3">We're here for you</div>

                <h1 className="text-5xl md:text-6xl xl:text-[4rem] font-serif font-bold text-foreground leading-[1.08] mb-6">
                  Contact our{" "}<br />
                  Edison team
                </h1>

                <p className="text-muted-foreground text-lg font-sans leading-relaxed mb-8 max-w-[460px]">
                  Compassionate care starts with a conversation. Reach out and our dedicated team will respond within 24 hours.
                </p>

                <div className="flex flex-wrap gap-2.5">
                  {trustBadges.map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center gap-2 bg-surface rounded-full px-4 py-2">
                      <Icon className="h-4 w-4 text-primary" />
                      <span className="text-sm font-sans font-semibold text-foreground">{label}</span>
                    </div>
                  ))}
                </div>
              </AnimatedSection>

              {/* RIGHT — contact info card */}
              <AnimatedSection delay={0.1}>
                {/* Quick Contact — same calm style as the approved home Contact: mist-blue panel, one
                    even list split by hairlines, plain blue icons (was a heavy charcoal card with icon circles) */}
                <div className="rounded-2xl p-7 md:p-9 bg-accent text-foreground">
                  <h3 className="font-serif font-bold text-xl mb-5">Quick Contact</h3>

                  <ul className="border-t border-primary/15">
                    <li className="border-b border-primary/15">
                      <a href={`tel:+1${phoneLink}`} className="flex items-center gap-4 py-4 group">
                        <Phone className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
                        <div>
                          <p className="text-muted-foreground text-sm font-sans">Phone</p>
                          <p className="font-bold font-sans text-primary">{contactInfo.phone}</p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-primary/40 ml-auto transition group-hover:text-primary group-hover:translate-x-0.5" />
                      </a>
                    </li>

                    <li className="border-b border-primary/15">
                      <a href={`mailto:${contactInfo.email}`} className="flex items-center gap-4 py-4 group">
                        <Mail className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="text-muted-foreground text-sm font-sans">Email</p>
                          <p className="font-semibold font-sans break-all group-hover:text-primary transition-colors">{contactInfo.email}</p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-primary/40 ml-auto transition group-hover:text-primary group-hover:translate-x-0.5 shrink-0" />
                      </a>
                    </li>

                    <li className="border-b border-primary/15">
                      <div className="flex items-start gap-4 py-4">
                        <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <p className="text-muted-foreground text-sm font-sans">Address</p>
                          <p className="font-semibold font-sans leading-relaxed">{contactInfo.address}</p>
                        </div>
                      </div>
                    </li>

                    <li className="border-b border-primary/15">
                      <div className="flex items-center gap-4 py-4">
                        <Clock className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
                        <div>
                          <p className="text-muted-foreground text-sm font-sans">Hours</p>
                          <p className="font-semibold font-sans">{OFFICE_HOURS}</p>
                        </div>
                      </div>
                    </li>
                  </ul>
                </div>
              </AnimatedSection>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            FORM + MAP
            ════════════════════════════════════════ */}
        <section className="py-12 md:py-16 bg-surface">
          <div className="container mx-auto px-6 md:px-10 max-w-6xl">
            <div className="grid lg:grid-cols-[3fr_2fr] gap-5 items-stretch">

              {/* ── Contact Form ── */}
              <AnimatedSection>
                <div className="rounded-2xl bg-background border border-border p-7 md:p-10 h-full shadow-[0_10px_40px_-18px_rgba(34,39,46,0.25)]">
                  <div className="mb-8 pb-6 border-b border-border">
                    {/* Label hidden per audit: <div className="el-eyebrow mb-3">Send a message</div> */}
                    <h2 className="text-3xl font-serif font-bold text-foreground leading-tight">
                      How can we help you?
                    </h2>
                    <p className="text-muted-foreground font-sans text-sm mt-2">
                      Fill out the form and a care specialist will contact you shortly.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="relative space-y-4">
                    {spamGuard.honeypotField}
                    <div className="grid sm:grid-cols-2 gap-4">
                      <Input
                        placeholder="Full Name *"
                        value={form.name}
                        onChange={e => setForm({ ...form, name: e.target.value })}
                        required
                        className={inputCls}
                      />
                      <Input
                        type="email"
                        placeholder="Email Address *"
                        value={form.email}
                        onChange={e => setForm({ ...form, email: e.target.value })}
                        required
                        className={inputCls}
                      />
                    </div>

                    <Input
                      type="tel"
                      placeholder="Phone Number *"
                      value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      required
                      className={inputCls}
                    />

                    <Select value={form.service} onValueChange={v => setForm({ ...form, service: v })}>
                      <SelectTrigger className={inputCls}>
                        <SelectValue placeholder="Select Service Needed" />
                      </SelectTrigger>
                      <SelectContent>
                        {serviceOptions.map(s => (
                          <SelectItem key={s} value={s} className="font-sans">{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Textarea
                      placeholder="Tell us about your needs..."
                      value={form.message}
                      onChange={e => setForm({ ...form, message: e.target.value })}
                      rows={5}
                      className="font-sans rounded-xl border-border bg-background resize-none"
                    />

                    <button type="submit" className="el-btn-primary w-full h-14 text-base">
                      <Send className="h-4 w-4" />
                      Send Message
                    </button>

                    <p className="text-xs text-center text-muted-foreground font-sans">
                      We'll respond within 24 hours · All information is kept confidential
                    </p>
                  </form>
                </div>
              </AnimatedSection>

              {/* ── Right column: stats + map ── */}
              <AnimatedSection delay={0.1} className="flex flex-col gap-4">

                {/* Facts as an open 2×2 grid split by hairlines, big blue numbers (were 4 white boxes) */}
                <ul className="grid grid-cols-2 border-y border-border">
                  {[
                    { val: "24h", label: "Response Time" },
                    { val: "Mon–Fri", label: "Office hours, 9–5" },
                    { val: "500+", label: "Families Served" },
                    { val: "100%", label: "Licensed Staff" },
                  ].map((stat, i) => (
                    <li key={stat.label} className={`py-5 ${i % 2 === 1 ? "pl-5 border-l border-border" : "pr-5"} ${i >= 2 ? "border-t border-border" : ""}`}>
                      <p className="text-3xl font-serif font-bold text-primary mb-1.5 leading-none">{stat.val}</p>
                      <p className="text-sm text-muted-foreground font-sans leading-tight">{stat.label}</p>
                    </li>
                  ))}
                </ul>

                {/* Map — plain frame with small corners and a hairline (was a padded white card) */}
                <div className="flex-1 rounded-xl overflow-hidden border border-border bg-background" style={{ minHeight: 260 }}>
                  <iframe
                    title="MintexCare Location"
                    src={mapSrc}
                    width="100%"
                    height="100%"
                    style={{ border: 0, minHeight: 258, display: "block" }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>

                {/* Fax — plain row with a blue icon (was a box with an icon square) */}
                <div className="flex items-center gap-3 py-3 border-y border-border">
                  <Phone className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
                  <p className="text-sm text-muted-foreground font-sans">Fax</p>
                  <p className="font-sans font-semibold text-foreground text-sm ml-auto">{contactInfo.fax}</p>
                </div>
              </AnimatedSection>

            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            FAQ
            ════════════════════════════════════════ */}
        <section className="py-14 md:py-20">
          {/* Heading left (sticks while you read the questions), numbered divided rows right (were boxed cards) */}
          <div className="container mx-auto px-6 md:px-10 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] gap-8 lg:gap-16 items-start">
            <div className="lg:sticky lg:top-32 lg:pt-4">
              {/* Label hidden per audit: <div className="el-eyebrow mb-3">Got questions?</div> */}
              <h2 className="text-3xl md:text-[2.625rem] font-serif font-bold text-foreground leading-tight">
                Frequently asked<br />questions
              </h2>
              <span aria-hidden="true" className="block h-1 w-14 bg-primary rounded-full mt-5" />
              <p className="text-muted-foreground font-sans text-base mt-5 max-w-sm leading-relaxed">
                Can't find what you're looking for? Feel free to reach out — we're happy to help.
              </p>
            </div>

            <div>
              <div className="border-t border-border">
                {faqs.map((faq, i) => (
                  <Accordion type="single" collapsible key={i}>
                    <AccordionItem
                      value={`faq-${i}`}
                      className="border-b border-border"
                    >
                      <AccordionTrigger className="font-sans font-semibold text-foreground text-[17px] py-5 md:py-6 text-left gap-4 hover:no-underline hover:text-primary data-[state=open]:text-primary [&>svg]:text-primary [&>svg]:h-5 [&>svg]:w-5">
                        <span className="flex items-center gap-4 md:gap-5 flex-1">
                          <span aria-hidden="true" className="w-7 shrink-0 text-sm font-bold tabular-nums text-primary/60">{String(i + 1).padStart(2, "0")}</span>
                          <span className="flex-1">{faq.q}</span>
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground font-sans text-[15px] pb-6 pl-11 md:pl-12 pr-9 leading-relaxed">
                        {faq.a}
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            BOTTOM CTA STRIP
            ════════════════════════════════════════ */}
        {/* Full-width mist-blue band (was a rounded box) */}
        <section className="py-12 md:py-16 bg-accent">
          <div className="container mx-auto px-6 md:px-10">
            <div>
              <div>
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                  <div>
                    {/* Label hidden per audit: <div className="el-eyebrow mb-3">Still have questions?</div> */}
                    <h3 className="text-2xl md:text-3xl font-serif font-bold text-accent-foreground mb-2">
                      Our care specialists are ready.
                    </h3>
                    <p className="text-accent-foreground/75 font-sans text-base max-w-md">
                      Call, email, or stop by — we're always happy to talk through your care options.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full md:w-auto">
                    <a href={`tel:+1${phoneLink}`} className="el-btn-primary">
                      <Phone className="h-4 w-4" /> Call Now
                    </a>
                    <a href={`mailto:${contactInfo.email}`} className="el-btn bg-background text-foreground hover:text-primary">
                      <Mail className="h-4 w-4" /> Email Us
                    </a>
                  </div>
                </div>
              </div>
            </div>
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
