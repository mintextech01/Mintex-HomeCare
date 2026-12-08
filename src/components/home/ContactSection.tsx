import { OFFICE_HOURS } from "@/config/contact";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Phone, Mail, MapPin, Clock, Facebook, Instagram, ArrowRight } from "lucide-react";
import { useAdmin } from "@/contexts/AdminContext";
import { useToast } from "@/hooks/use-toast";
import { useSpamGuard } from "@/hooks/useSpamGuard";
import { CONTACT_SERVICE_OPTIONS as serviceOptions } from "@/data/serviceIndex";
import { trackLead, type LeadSource } from "@/lib/leads";
import { Link, useNavigate } from "react-router-dom";
import { Badge, TwoTone, CARD, ICON_CIRCLE, DIVIDE, TEXT_INK, TEXT_MUTED } from "@/components/site/ui";

/**
 * Audit Phase 1: phone (bold blue, tap-to-call, fax on the same row), email, address and hours are
 * one plain list split by hairlines with small blue icons (no icon squares); the dark charcoal
 * info card and the bordered form card are gone — the form sits on a soft panel with small
 * corners. No scroll fades. Label kept (one of the three sections that keep it). Wording unchanged.
 */
const FIELD = "h-12 rounded-xl font-sans border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)] bg-[#F6F9FD] dark:bg-[rgba(255,255,255,0.04)]";

const ContactSection = () => {
  const { addSubmission, contactInfo } = useAdmin();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", service: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const spamGuard = useSpamGuard();

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Invalid email format";
    if (!form.phone.trim()) errs.phone = "Phone is required";
    else if (!/^[\d\s\-\+\(\)]{7,}$/.test(form.phone)) errs.phone = "Invalid phone format";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (spamGuard.isSpam()) {
      navigate("/thank-you", { state: { source: "contact" satisfies LeadSource } });
      return;
    }
    if (!validate()) return;
    try {
      await addSubmission({ ...form, type: "contact" });
      trackLead("contact", { care_type: form.service });
      spamGuard.reset();
      navigate("/thank-you", { state: { source: "contact" satisfies LeadSource, name: form.name.trim().split(" ")[0] } });
    } catch (err: any) {
      console.error("Contact submission error:", err);
      toast({ title: "Submission failed", description: err?.message ?? "Please try again.", variant: "destructive" });
    }
  };

  const phoneLink = contactInfo.phone.replace(/[^\d+]/g, "");

  return (
    <section id="contact" className="py-12 md:py-16">
      <div className="container mx-auto px-6 md:px-10">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">

          {/* ── LEFT: heading, then the phone number as the main thing, then the other details as plain lines ── */}
          <div>
            <Badge>{contactInfo.sectionEyebrow || "Get in touch"}</Badge>
            {(() => {
              // Two-tone like the other homepage headings: last two words in bold blue (text from Admin, unchanged).
              const words = (contactInfo.sectionHeading || "Ready to get started?").split(" ");
              const cut = words.length > 2 ? words.length - 2 : words.length - 1;
              return <TwoTone light={words.slice(0, cut).join(" ")} bold={words.slice(cut).join(" ")} className="mb-3" />;
            })()}
            <p className={`text-base ${TEXT_MUTED} mb-8 max-w-md`}>{contactInfo.sectionDescription || "Contact us today for a free, no-obligation consultation. Let us show you why families across New Jersey trust MintexCare."}</p>

            <h3 className={`text-lg font-bold ${TEXT_INK} mb-4`}>Contact Information</h3>

            <ul className={`rounded-3xl ${CARD} px-5 divide-y ${DIVIDE} ${TEXT_INK}`}>
              <li className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3.5">
                <span className={`${ICON_CIRCLE} h-9 w-9`}><Phone className="h-4 w-4" aria-hidden="true" /></span>
                <a href={`tel:+1${phoneLink}`} className="font-bold text-primary underline-offset-4 hover:underline">{contactInfo.phone}</a>
                <span className={`text-sm ${TEXT_MUTED} sm:ml-auto`}>Fax: {contactInfo.fax}</span>
              </li>
              <li className="flex items-center gap-3 py-3.5">
                <span className={`${ICON_CIRCLE} h-9 w-9`}><Mail className="h-4 w-4" aria-hidden="true" /></span>
                <a href={`mailto:${contactInfo.email}`} className="break-all underline-offset-4 hover:underline hover:text-primary transition-colors">{contactInfo.email}</a>
              </li>
              <li className="flex items-center gap-3 py-3.5">
                <span className={`${ICON_CIRCLE} h-9 w-9`}><MapPin className="h-4 w-4" aria-hidden="true" /></span>
                {contactInfo.address}
              </li>
              <li className="flex items-center gap-3 py-3.5">
                <span className={`${ICON_CIRCLE} h-9 w-9`}><Clock className="h-4 w-4" aria-hidden="true" /></span>
                {OFFICE_HOURS}
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
              <Link to="/contact" className="group inline-flex items-center gap-1.5 text-[15px] font-semibold text-primary">
                More ways to reach us <ArrowRight className="h-4 w-4" />
              </Link>
              <div className="flex items-center gap-3">
                <h3 className={`text-sm font-semibold ${TEXT_MUTED}`}>Follow Us</h3>
                <a href={contactInfo.facebookUrl || "https://www.facebook.com/profile.php?id=61566851474928"} target="_blank" rel="noopener noreferrer" className="h-11 w-11 rounded-full border border-border flex items-center justify-center text-foreground hover:text-primary hover:border-primary transition-colors" aria-label="Facebook"><Facebook className="h-5 w-5" /></a>
                <a href={contactInfo.instagramUrl || "https://www.instagram.com/mintexhomecare/"} target="_blank" rel="noopener noreferrer" className="h-11 w-11 rounded-full border border-border flex items-center justify-center text-foreground hover:text-primary hover:border-primary transition-colors" aria-label="Instagram"><Instagram className="h-5 w-5" /></a>
              </div>
            </div>
          </div>

          {/* ── RIGHT: the form as one white card (same as the Contact page form): soft inputs,
                 phone + service side by side, a normal-size message box and a normal-size pill button ── */}
          <div>
            <form onSubmit={handleSubmit} className={`relative flex flex-col gap-4 rounded-3xl ${CARD} p-6 md:p-9`}>
              {spamGuard.honeypotField}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Input placeholder="Full Name *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={`${FIELD} ${errors.name ? "border-destructive" : ""}`} />
                  {errors.name && <p className="text-xs text-destructive mt-1 font-sans">{errors.name}</p>}
                </div>
                <div>
                  <Input type="email" placeholder="Email Address *" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={`${FIELD} ${errors.email ? "border-destructive" : ""}`} />
                  {errors.email && <p className="text-xs text-destructive mt-1 font-sans">{errors.email}</p>}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Input type="tel" placeholder="Phone Number *" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className={`${FIELD} ${errors.phone ? "border-destructive" : ""}`} />
                  {errors.phone && <p className="text-xs text-destructive mt-1 font-sans">{errors.phone}</p>}
                </div>
                <Select value={form.service} onValueChange={v => setForm({ ...form, service: v })}>
                  <SelectTrigger aria-label="Service needed" className={FIELD}><SelectValue placeholder="Service Needed" /></SelectTrigger>
                  <SelectContent>
                    {serviceOptions.map(s => <SelectItem key={s} value={s} className="font-sans">{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Textarea placeholder="Your Message" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} rows={5}
                className="resize-none rounded-xl font-sans border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)] bg-[#F6F9FD] dark:bg-[rgba(255,255,255,0.04)]" />
              <div className="pt-1">
                <button type="submit"
                  className="group inline-flex items-center justify-center gap-3 min-h-12 rounded-full bg-primary pl-6 pr-2 py-2 text-[15px] font-semibold text-white shadow-lg transition-colors hover:bg-[#173F75]">
                  Send Message
                  <span className="grid place-items-center h-9 w-9 rounded-full bg-[#FFFFFF] text-primary"><ArrowRight className="h-4 w-4" /></span>
                </button>
              </div>
            </form>
          </div>

        </div>
      </div>
    </section>
  );
};

export default ContactSection;
