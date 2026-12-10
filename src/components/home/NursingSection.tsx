import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAdmin } from "@/contexts/AdminContext";
import { SERVICE_INDEX } from "@/data/serviceIndex";

/**
 * Styled like the home hero / About: pill badge + two-tone Nunito heading + pill button on the
 * left (sticky on desktop), six compact white cards on the right (picture left, text right).
 * Each card shows the same photo as its service page (Admin → Services — 3. Nursing Care at Home,
 * one photo per service), in full (not cropped)
 * on the left of the card; otherwise no picture. Titles, descriptions and links are unchanged.
 */
// Names and one-liners come from the service index (same wording as the service pages), so the
// therapy cards say "support" and never suggest we replace the licensed therapist.
const NURSING_SLUGS = ["physical-therapy", "occupational-therapy", "speech-therapy", "iv-therapy", "wound-care", "medication-management"];
const cards = NURSING_SLUGS.map(slug => {
  const s = SERVICE_INDEX.find(x => x.slug === slug)!;
  return { title: s.name, link: `/services/${s.slug}`, description: s.short };
});

/** Same order as `cards`: the service page photo keys (one photo per service, used in both places). */
const cardKeys = [
  "svcPhysicalTherapy",
  "svcOccupationalTherapy",
  "svcSpeechTherapy",
  "svcIvTherapy",
  "svcWoundCare",
  "svcMedicationManagement",
] as const;

const NursingSection = () => {
  const { siteImages, requestSiteImages } = useAdmin();
  // These photos belong to the service pages, so the homepage loads them here itself.
  useEffect(() => { requestSiteImages([...cardKeys]); }, [requestSiteImages]);

  return (
    <section className="py-14 md:py-20">
      <div className="container mx-auto px-6 md:px-10">
        <div className="hero-mx grid lg:grid-cols-[1fr_2fr] gap-10 lg:gap-14 items-start">

          {/* Heading (left on desktop, stays in view while the cards scroll past) */}
          <div className="lg:sticky lg:top-36">
            <div className="inline-flex items-center whitespace-nowrap rounded-full border border-primary/25 bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)]
                            px-4 py-1.5 mb-5 text-xs font-semibold text-primary">
              Nursing care at home
            </div>
            <h2
              className="font-light text-[#0F2A4F] dark:text-white leading-[1.12] tracking-[-0.01em] mb-4"
              style={{ fontSize: "clamp(2rem, 3.4vw, 3rem)" }}
            >
              Nursing and therapy support<br />
              <span className="font-bold text-primary">in your own living room</span>
            </h2>
            <p className="text-[15px] text-[#5B6470] dark:text-[#B4BFCD] leading-relaxed max-w-sm">
              Clinical care is given by licensed nurses and follows your doctor's orders, without the waiting room.
            </p>
          </div>

          {/* White cards, two columns from tablet up; "View All Services" on the right below them */}
          <div>
          <ul className="grid sm:grid-cols-2 gap-3 md:gap-4">
            {cards.map((card, idx) => {
              const customImg = siteImages[cardKeys[idx]];
              return (
                <li key={card.title}>
                  <Link
                    to={card.link}
                    className="group flex h-full items-center gap-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B1F25] border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]
                               p-4 shadow-[0_16px_40px_-24px_rgba(15,42,79,0.18)]
                               transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_20px_44px_-22px_rgba(15,42,79,0.28)]
                               focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {/* Whole illustration visible (contain, not crop) */}
                    {customImg && (
                      <img
                        src={customImg}
                        alt={card.title}
                        className="h-20 w-20 object-contain shrink-0 rounded-xl"
                        loading="lazy"
                        decoding="async"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-bold text-base text-[#22272E] dark:text-white leading-snug transition-colors group-hover:text-primary">
                          {card.title}
                        </span>
                        <ArrowRight className="h-4 w-4 text-primary shrink-0 transition-transform group-hover:translate-x-0.5" />
                      </div>
                      <p className="text-[13px] text-[#5B6470] dark:text-[#B4BFCD] leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 flex justify-end">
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

export default NursingSection;
