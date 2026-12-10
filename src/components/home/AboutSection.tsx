import { Link } from "react-router-dom";
import { ArrowRight, Check, MapPin } from "lucide-react";
import { useAdmin } from "@/contexts/AdminContext";

const features = [
  "Certified, background-checked caregivers",
  "A care plan made for your loved one, not a template",
  "Care around the clock, 7 days a week, holidays too",
  "Licensed by the State of New Jersey, bonded and insured",
];

/**
 * About, styled in the same language as the home hero (wording unchanged):
 *   - sits straight on the page (no outer box)
 *   - photo in a white frame panel with the hero's soft shadow + a small white "Based in Edison"
 *     card overlapping its corner (like the hero's facts card)
 *   - text sits in the hero's white rounded panel, overlapping the photo on desktop (like the
 *     hero panel overlaps the hero photo): pill badge, Nunito heading (light navy + bold blue),
 *     intro, hero-style tick list under a hairline, pill CTA. Brand blues only.
 */
const AboutSection = () => {
  const { siteImages } = useAdmin();

  return (
    <section id="about" className="pt-6 pb-14 md:pt-8 md:pb-20">
      <div className="container mx-auto px-6 md:px-10">
        <div className="hero-mx relative">
          <div className="grid lg:grid-cols-[6fr_5fr] gap-12 lg:gap-0 items-center">

            {/* ── LEFT: framed photo + floating card ── */}
            <div className="relative order-2 lg:order-1 pb-8 lg:pb-0">
              <div className="rounded-[32px] bg-[#FFFFFF] dark:bg-[#1B1F25] p-2 border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]
                              shadow-[0_24px_60px_-24px_rgba(15,42,79,0.22)]">
                <div className="rounded-[26px] overflow-hidden aspect-[4/5] max-h-[540px] lg:aspect-auto lg:h-[520px]">
                  <img
                    src={siteImages.about}
                    alt="Caregiver providing compassionate home care"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="absolute left-4 -bottom-0 lg:-left-6 lg:-bottom-6 flex items-center gap-3
                              rounded-2xl bg-[#FFFFFF] dark:bg-[#1B1F25] border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]
                              shadow-xl px-4 py-3">
                <span className="grid place-items-center h-9 w-9 rounded-full bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)] text-primary shrink-0">
                  <MapPin className="h-4 w-4" />
                </span>
                <span className="text-sm font-semibold text-[#22272E] dark:text-white whitespace-nowrap">
                  Based in Edison, NJ
                </span>
              </div>
            </div>

            {/* ── RIGHT: text in the hero's white rounded panel, overlapping the photo on desktop ── */}
            <div className="order-1 lg:order-2 relative z-10 lg:-ml-28 xl:-ml-36
                            rounded-3xl lg:rounded-[32px] bg-[#FFFFFF] dark:bg-[#1B1F25]
                            border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]
                            shadow-[0_24px_60px_-24px_rgba(15,42,79,0.22)]
                            p-6 sm:p-8 lg:py-10 lg:px-10 xl:py-12 xl:px-14">
              <div className="inline-flex items-center whitespace-nowrap rounded-full border border-primary/25 bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)]
                              px-4 py-1.5 mb-5 text-xs font-semibold text-primary">
                About MintexCare
              </div>

              <h2
                className="font-light text-[#0F2A4F] dark:text-white leading-[1.12] tracking-[-0.01em] mb-5"
                style={{ fontSize: "clamp(2rem, 3.4vw, 3rem)" }}
              >
                A New Jersey home care agency<br />
                <span className="font-bold text-primary">that keeps things personal</span>
              </h2>

              <p className="text-[#5B6470] dark:text-[#B4BFCD] text-base md:text-[17px] leading-relaxed max-w-[540px] mb-3">
                Most families call us when something has changed. Mom had a fall. Dad is home from the
                hospital. Or the family group chat has turned into a daily debate about who's checking on Grandma.
              </p>
              <p className="text-[#5B6470] dark:text-[#B4BFCD] text-base md:text-[17px] leading-relaxed max-w-[540px]">
                We make that part easier. MintexCare is a home healthcare agency based in Edison. Our certified
                caregivers follow a care plan built around one person: your loved one. Care is available 24/7,
                holidays included, and every plan is overseen by a registered nurse.
              </p>

              {/* Hero-style tick list under a hairline */}
              <ul className="mt-6 pt-5 mb-8 border-t border-[#E3E8EF] dark:border-[rgba(255,255,255,0.1)] flex flex-col gap-3">
                {features.map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-[15px] font-medium text-[#22272E] dark:text-[#E6ECF3] leading-snug">
                    <Check className="h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                to="/about"
                className="group inline-flex items-center justify-center gap-3 min-h-12 rounded-full bg-primary pl-5 sm:pl-6 pr-2 py-2
                           whitespace-nowrap text-[14px] sm:text-[15px] font-semibold text-white shadow-lg transition-colors hover:bg-[#173F75]
                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Learn More About Us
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

export default AboutSection;
