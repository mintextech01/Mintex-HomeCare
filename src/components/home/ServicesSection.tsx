import { Link } from "react-router-dom";
import { useAdmin } from "@/contexts/AdminContext";
import { ArrowRight, Clock, Home, Stethoscope, Activity, Dumbbell, Building2 } from "lucide-react";


const SERVICE_META = [
  { icon: Clock,       label: "Hourly Care",           title: "Flexible hourly support",       description: "Flexible hourly visits tailored to your schedule — from a few hours a week to daily support.",              btnLabel: "Learn more",    link: "/services/hourly-care", imgKey: "serviceCard1" as const },
  { icon: Home,        label: "Live-In Care",           title: "Round-the-clock home care",      description: "A dedicated caregiver lives with your loved one for continuous, personalized support.",                    btnLabel: "Explore care",  link: "/services/live-in-24-hour-care", imgKey: "serviceCard2" as const },
  { icon: Activity,    label: "Post-Surgery Recovery",  title: "Recover safely at home",         description: "Medication reminders, mobility assistance, and wound monitoring — all at home.",                          btnLabel: "Get started",   link: "/services/post-surgery-care", imgKey: "serviceCard3" as const },
  { icon: Stethoscope, label: "Skilled Nursing",        title: "Clinical care at home",          description: "Licensed nurses providing IV therapy, wound treatment, and chronic disease management.",                   btnLabel: "View scope",    link: "/services/skilled-nursing", imgKey: "serviceCard4" as const },
  { icon: Dumbbell,    label: "Rehab Support",          title: "Regain your independence",       description: "Therapy aides helping clients rebuild mobility and confidence after illness or injury.",                   btnLabel: "Learn more",    link: "/services/therapy-support", imgKey: "serviceCard5" as const },
  { icon: Building2,   label: "Facility Staffing",      title: "Reliable facility staffing",     description: "HHA and CNA staffing for assisted living, nursing homes, and rehab centers across NJ.",                  btnLabel: "Partner with us", link: "/facility-staffing", imgKey: "serviceCard6" as const },
];

/**
 * Reads as a continuation of the home hero: six compact white cards on the left, and on the
 * right a white rounded panel in the same style as the hero's right-hand panel (pill badge,
 * two-tone heading, intro, hairline divider, pill button). Text is unchanged.
 */
const ServicesSection = () => {
  const { siteImages } = useAdmin();
  const services = SERVICE_META.map(s => ({ ...s, image: siteImages[s.imgKey] }));
  return (
    <section id="services" className="py-14 md:py-20">
      <div className="container mx-auto px-6 md:px-10">
        <div className="hero-mx grid lg:grid-cols-[2fr_1fr] gap-10 lg:gap-14 items-start">

          {/* Heading (right on desktop, first on mobile; stays in view while the cards scroll past) */}
          <div className="lg:order-2 lg:sticky lg:top-36 lg:ml-auto lg:max-w-sm">
            <div className="inline-flex items-center whitespace-nowrap rounded-full border border-primary/25 bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)]
                            px-4 py-1.5 mb-5 text-xs font-semibold text-primary">
              What we offer
            </div>
            <h2
              className="font-light text-[#0F2A4F] dark:text-white leading-[1.12] tracking-[-0.01em] mb-5"
              style={{ fontSize: "clamp(2rem, 3.4vw, 3rem)" }}
            >
              Our home care<br />
              <span className="font-bold text-primary">services</span>
            </h2>
            <p className="text-[15px] text-[#5B6470] dark:text-[#B4BFCD] leading-relaxed max-w-sm">
              Comprehensive care solutions designed to improve your general health and well-being
            </p>
          </div>

          {/* White cards (left on desktop), two columns from tablet up; "View All Services" below them */}
          <div className="lg:order-1">
          <ul className="grid sm:grid-cols-2 gap-3 md:gap-4">
            {services.map(service => (
              <li key={service.label}>
                <Link
                  to={service.link}
                  aria-label={`${service.title}: ${service.btnLabel}`}
                  className="group flex h-full items-center gap-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B1F25] border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]
                             p-4 shadow-[0_16px_40px_-24px_rgba(15,42,79,0.18)]
                             transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_20px_44px_-22px_rgba(15,42,79,0.28)]
                             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {service.image && (
                    <img
                      src={service.image}
                      alt={service.title}
                      className="h-20 w-20 object-cover shrink-0 rounded-xl"
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="font-bold text-base text-[#22272E] dark:text-white leading-snug transition-colors group-hover:text-primary">
                        {service.title}
                      </h3>
                      <ArrowRight className="h-4 w-4 text-primary shrink-0 transition-transform group-hover:translate-x-0.5" />
                    </div>
                    <p className="text-[13px] text-[#5B6470] dark:text-[#B4BFCD] leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex justify-end lg:justify-start">
            <Link
              to="/services"
              className="group inline-flex items-center justify-center gap-3 min-h-12 rounded-full bg-primary pl-5 sm:pl-6 pr-2 py-2
                         whitespace-nowrap text-[14px] sm:text-[15px] font-semibold text-white shadow-lg transition-colors hover:bg-[#173F75]
                         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              View All Services
              <span className="grid place-items-center h-9 w-9 rounded-full bg-[#FFFFFF] text-primary">
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
