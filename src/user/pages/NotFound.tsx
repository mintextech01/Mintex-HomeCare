import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { useAdmin } from "@/contexts/AdminContext";
import { Home, Stethoscope, MapPin, CalendarCheck, Phone, ArrowRight } from "lucide-react";

// Shown for unknown routes in the app, and prerendered to dist/404.html, which Firebase Hosting
// serves (with a 404 status) for any URL that has no page.
// Design audit: "404" in soft Mintex blue; the three helpful links are open columns between
// hairlines with plain blue icons (were cards with icon squares). Wording unchanged.

const LINKS = [
  { to: "/services",          icon: Stethoscope,   label: "Care Services",     text: "Personal care, nursing, live-in care and more" },
  { to: "/areas-we-serve",    icon: MapPin,        label: "Areas We Serve",    text: "Find home care in your county or town" },
  { to: "/free-consultation", icon: CalendarCheck, label: "Free Consultation", text: "Talk to a care coordinator, at no cost" },
];

const NotFound = () => {
  const { contactInfo } = useAdmin();
  const tel = contactInfo.phone.replace(/[^\d+]/g, "");

  return (
    <>
      <Header />
      <main className="theme-el flex min-h-[100svh] items-center justify-center pt-28 lg:pt-36 pb-20">
        <div className="container mx-auto px-6 md:px-10 text-center max-w-3xl">
          <p className="font-serif font-extrabold leading-none mb-4 text-primary/15" style={{ fontSize: "clamp(6rem, 18vw, 10rem)" }}>
            404
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">We couldn't find that page</h1>
          <p className="text-muted-foreground mb-10 max-w-md mx-auto leading-relaxed">
            The page may have moved or the link may be out of date. These pages might help, or call us Monday to Friday, 9 AM – 5 PM.
          </p>

          <ul className="grid sm:grid-cols-3 border-y border-border mb-10 text-left">
            {LINKS.map(({ to, icon: I, label, text }, i) => (
              <li key={to} className={i === 0 ? "" : "border-t sm:border-t-0 sm:border-l border-border"}>
                <Link to={to} className={`group h-full flex flex-col py-6 ${i === 0 ? "sm:pr-6" : "sm:px-6"}`}>
                  <I className="w-6 h-6 text-primary mb-3" strokeWidth={1.75} aria-hidden="true" />
                  <span className="flex items-center gap-1.5 font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
                    {label} <ArrowRight className="h-4 w-4 text-primary opacity-0 -ml-1 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                  </span>
                  <span className="block text-sm text-muted-foreground leading-snug">{text}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <Link to="/" className="el-btn-primary">
              <Home className="h-4 w-4" /> Back to Home
            </Link>
            <a href={`tel:+1${tel}`} className="el-btn-soft">
              <Phone className="h-4 w-4" /> Call {contactInfo.phone}
            </a>
            <Link to="/contact" className="el-link group px-3">
              Contact us <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
      <AccessibilityButton />
    </>
  );
};

export default NotFound;
