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

/**
 * Audit Phase 1: phone (bold blue, tap-to-call, fax on the same row), email, address and hours are
 * one plain list split by hairlines with small blue icons (no icon squares); the dark charcoal
 * info card and the bordered form card are gone — the form sits on a soft panel with small
 * corners. No scroll fades. Label kept (one of the three sections that keep it). Wording unchanged.
 */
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
    <section id="contact" className="py-14 md:py-20">
      <div className="container mx-auto px-6 md:px-10">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-stretch">

          {/* ── LEFT: heading, then the phone number as the main thing, then the other details as plain lines ── */}
          <div>
            <div className="el-eyebrow mb-3">{contactInfo.sectionEyebrow || "Get in touch"}</div>
            <h2 className="text-3xl md:text-[2.625rem] font-serif font-bold text-foreground mb-3 leading-tight">{contactInfo.sectionHeading || "Ready to get started?"}</h2>
            <p className="text-base text-muted-foreground font-sans mb-8 max-w-md">{contactInfo.sectionDescription || "Contact us today for a free, no-obligation consultation. Let us show you why families across New Jersey trust MintexCare."}</p>

            <h3 className="font-serif text-xl font-bold text-foreground mb-4">Contact Information</h3>

            <ul className="border-t border-border font-sans text-foreground">
              <li className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3.5 border-b border-border">
                <Phone className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                <a href={`tel:+1${phoneLink}`} className="font-bold text-primary underline-offset-4 hover:underline">{contactInfo.phone}</a>
                <span className="text-sm text-muted-foreground sm:ml-auto">Fax: {contactInfo.fax}</span>
              </li>
              <li className="flex items-center gap-3 py-3.5 border-b border-border">
                <Mail className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                <a href={`mailto:${contactInfo.email}`} className="break-all underline-offset-4 hover:underline hover:text-primary transition-colors">{contactInfo.email}</a>
              </li>
              <li className="flex items-center gap-3 py-3.5 border-b border-border">
                <MapPin className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                {contactInfo.address}
              </li>
              <li className="flex items-center gap-3 py-3.5 border-b border-border">
                <Clock className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                {OFFICE_HOURS}
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
              <Link to="/contact" className="el-link group">
                More ways to reach us <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <div className="flex items-center gap-3">
                <h3 className="text-sm font-sans font-semibold text-muted-foreground">Follow Us</h3>
                <a href={contactInfo.facebookUrl || "https://www.facebook.com/profile.php?id=61566851474928"} target="_blank" rel="noopener noreferrer" className="h-11 w-11 rounded-full border border-border flex items-center justify-center text-foreground hover:text-primary hover:border-primary transition-colors" aria-label="Facebook"><Facebook className="h-5 w-5" /></a>
                <a href={contactInfo.instagramUrl || "https://www.instagram.com/mintexhomecare/"} target="_blank" rel="noopener noreferrer" className="h-11 w-11 rounded-full border border-border flex items-center justify-center text-foreground hover:text-primary hover:border-primary transition-colors" aria-label="Instagram"><Instagram className="h-5 w-5" /></a>
              </div>
            </div>
          </div>

          {/* ── RIGHT: the form on a mist-blue panel that runs the full height of the left column
                 (the message box grows to fill it, so there is no empty corner under the form) ── */}
          <div className="h-full">
            <form onSubmit={handleSubmit} className="relative h-full flex flex-col gap-4 rounded-2xl bg-accent p-6 md:p-10">
              {spamGuard.honeypotField}
              <div>
                <Input placeholder="Full Name *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={`h-12 rounded-xl bg-background font-sans ${errors.name ? "border-destructive" : ""}`} />
                {errors.name && <p className="text-xs text-destructive mt-1 font-sans">{errors.name}</p>}
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Input type="email" placeholder="Email Address *" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={`h-12 rounded-xl bg-background font-sans ${errors.email ? "border-destructive" : ""}`} />
                  {errors.email && <p className="text-xs text-destructive mt-1 font-sans">{errors.email}</p>}
                </div>
                <div>
                  <Input type="tel" placeholder="Phone Number *" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className={`h-12 rounded-xl bg-background font-sans ${errors.phone ? "border-destructive" : ""}`} />
                  {errors.phone && <p className="text-xs text-destructive mt-1 font-sans">{errors.phone}</p>}
                </div>
              </div>
              <Select value={form.service} onValueChange={v => setForm({ ...form, service: v })}>
                <SelectTrigger aria-label="Service needed" className="h-12 rounded-xl bg-background font-sans"><SelectValue placeholder="Service Needed" /></SelectTrigger>
                <SelectContent>
                  {serviceOptions.map(s => <SelectItem key={s} value={s} className="font-sans">{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Textarea placeholder="Your Message" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} rows={5} className="flex-1 min-h-[140px] resize-none rounded-xl bg-background font-sans" />
              <button type="submit" className="el-btn-primary w-full">Send Message</button>
            </form>
          </div>

        </div>
      </div>
    </section>
  );
};

export default ContactSection;
