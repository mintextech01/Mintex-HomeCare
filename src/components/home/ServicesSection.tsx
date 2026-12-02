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
 * Audit Phase 1: services as photo-and-text rows split by hairlines (two columns on desktop)
 * instead of a 3×2 grid of identical rounded cards. No scroll fades, no arrow circles.
 * Label, heading, intro, all six services and their link texts are unchanged.
 */
const ServicesSection = () => {
  const { siteImages } = useAdmin();
  const services = SERVICE_META.map(s => ({ ...s, image: siteImages[s.imgKey] }));
  return (
    <section id="services" className="py-14 md:py-20 bg-surface">
      <div className="container mx-auto px-6 md:px-10">

        {/* Heading — left, with "View all" on the right */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="el-eyebrow mb-3">What we offer</div>
            <h2 className="text-3xl md:text-[2.625rem] font-serif font-bold text-foreground mb-3 leading-tight">
              Our home care services
            </h2>
            <p className="text-muted-foreground text-base font-sans">
              Comprehensive care solutions designed to improve your general health and well-being
            </p>
          </div>
          <Link to="/services" className="el-btn-primary group shrink-0 self-start md:self-auto">
            View All Services <ArrowRight className="h-4 w-4 transition-transform" />
          </Link>
        </div>

        <ul className="grid grid-cols-1 lg:grid-cols-2 lg:gap-x-14 border-t border-border">
          {services.map(service => (
            <li key={service.label} className="border-b border-border">
              <Link
                to={service.link}
                className="group flex gap-5 md:gap-7 py-6 md:py-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
              >
                <div className="relative shrink-0 w-28 h-28 sm:w-44 sm:h-32 md:w-52 md:h-36 rounded-md overflow-hidden bg-muted">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>

                <div className="flex flex-col min-w-0 flex-1">
                  <h3 className="text-foreground font-bold text-xl leading-snug mb-1.5 group-hover:text-primary transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed font-sans mb-2 flex-1">
                    {service.description}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-base font-bold font-sans text-primary">
                    {service.btnLabel}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ServicesSection;
