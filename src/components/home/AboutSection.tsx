import { Link } from "react-router-dom";
import { ArrowRight, Check, MapPin } from "lucide-react";
import { useAdmin } from "@/contexts/AdminContext";

const features = [
  "Compassionate, certified caregivers",
  "Personalized care plans for every client",
  "Care available 24/7, including holidays",
  "State-licensed & insured agency in NJ",
];

/**
 * About, styled in the same language as the home hero (wording unchanged):
 *   - sits straight on the page (no outer box)
 *   - photo in a white frame panel with the hero's soft shadow + a small white "Based in Edison"
 *     card overlapping its corner (like the hero's facts card)
 *   - pill badge, Montserrat heading (light navy + bold blue), points in a white card,
 *     pill CTA with a white arrow circle. Brand blues only.
 */
const AboutSection = () => {
  const { siteImages } = useAdmin();

  return (
    <section id="about" className="pt-6 pb-14 md:pt-8 md:pb-20">
      <div className="container mx-auto px-6 md:px-10">
        <div className="hero-mx relative">
          <div className="grid lg:grid-cols-[5fr_6fr] gap-12 xl:gap-20 items-center">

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

            {/* ── RIGHT: text ── */}
            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center whitespace-nowrap rounded-full border border-primary/25 bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)]
                              px-4 py-1.5 mb-5 text-xs font-semibold text-primary">
                About MintexCare
              </div>

              <h2
                className="font-light text-[#0F2A4F] dark:text-white leading-[1.12] tracking-[-0.01em] mb-5"
                style={{ fontSize: "clamp(2rem, 3.4vw, 3rem)" }}
              >
                Trusted home care<br />
                <span className="font-bold text-primary">built on compassion</span>
              </h2>

              <p className="text-[#5B6470] dark:text-[#B4BFCD] text-base md:text-[17px] leading-relaxed mb-7 max-w-[520px]">
                MintexCare is a New Jersey-based home healthcare agency dedicated to
                providing high-quality, personalized care — so your loved ones can
                thrive in the comfort of their own home.
              </p>

              <ul className="mb-8 max-w-[560px] rounded-3xl bg-[#FFFFFF] dark:bg-[#1B1F25] border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]
                             shadow-[0_24px_60px_-28px_rgba(15,42,79,0.18)]
                             divide-y divide-[#E3E8EF] dark:divide-[rgba(255,255,255,0.08)]">
                {features.map(f => (
                  <li key={f} className="flex items-center gap-3 px-5 py-3.5">
                    <span className="grid place-items-center h-7 w-7 rounded-full bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)] text-primary shrink-0">
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
                    </span>
                    <span className="text-[15px] md:text-base font-medium text-[#22272E] dark:text-[#E6ECF3] leading-snug">{f}</span>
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
