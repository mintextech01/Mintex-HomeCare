import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { useAdmin } from "@/contexts/AdminContext";
import { Stethoscope, MapPin, CalendarCheck, ArrowRight } from "lucide-react";
import {
  Badge, TwoTone, PillLink, SoftPill, CallPill,
  CARD, CARD_HOVER, ICON_CIRCLE, TEXT_INK, TEXT_MUTED, HERO_BG,
} from "@/components/site/ui";

// Shown for unknown routes in the app, and prerendered to dist/404.html, which Firebase Hosting
// serves (with a 404 status) for any URL that has no page.
// Shared design kit: centered hero on the mist gradient, "404" as the page badge, two-tone title,
// the three helpful links as white cards with mist icon circles, pill buttons. Wording unchanged.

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
      <main className={`theme-el flex min-h-[100svh] items-center justify-center pt-32 md:pt-40 pb-16 md:pb-20 ${HERO_BG}`}>
        <div className="container mx-auto px-6 md:px-10 text-center max-w-3xl">
          <Badge>404</Badge>
          <TwoTone as="h1" size="hero" light="We couldn't find" bold="that page" className="mb-4" />
          <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed mb-10 max-w-md mx-auto`}>
            The page may have moved or the link may be out of date. These pages might help, or call us Monday to Friday, 9 AM – 5 PM.
          </p>

          <ul className="grid sm:grid-cols-3 gap-4 mb-10 text-left">
            {LINKS.map(({ to, icon: I, label, text }) => (
              <li key={to}>
                <Link to={to} className={`group h-full flex flex-col rounded-2xl ${CARD} ${CARD_HOVER} p-5
                                          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}>
                  <span className={`${ICON_CIRCLE} h-11 w-11 mb-4`}>
                    <I className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className={`flex items-center gap-1.5 font-bold ${TEXT_INK} mb-1 group-hover:text-primary transition-colors`}>
                    {label} <ArrowRight className="h-4 w-4 text-primary" />
                  </span>
                  <span className={`block text-sm ${TEXT_MUTED} leading-snug`}>{text}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center items-center">
            <PillLink to="/">Back to Home</PillLink>
            <CallPill tel={tel}>Call {contactInfo.phone}</CallPill>
            <SoftPill to="/contact">Contact us</SoftPill>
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
