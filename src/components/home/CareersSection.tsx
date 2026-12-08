import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { useAdmin } from "@/contexts/AdminContext";
import { SectionHead, PillLink, CARD, PHOTO_SHADOW, LINE, TEXT_INK, TEXT_MUTED } from "@/components/site/ui";

const benefits = ["Competitive Compensation", "Flexible Scheduling", "Ongoing Training & Support", "Growth Opportunities"];

/**
 * Audit Phase 1: no big mist-blue rounded box. Text leads on the left, the photo sits on the
 * right (the mirror of About, which has its photo on the left) with small 6px corners.
 * Benefits are a 2×2 list split by hairlines with plain blue ticks (no circles).
 * No scroll fade. Label "Join us" hidden (kept in a comment). Wording unchanged.
 */
const CareersSection = () => {
  const { siteImages } = useAdmin();
  return (
  <section className="py-12 md:py-16">
    <div className="container mx-auto px-6 md:px-10">
      <div className="grid md:grid-cols-[7fr_5fr] gap-10 lg:gap-16 items-center">

        {/* ── Text ── */}
        <div className="order-2 md:order-1">
          <SectionHead badge="Join us" light="Join the" bold="MintexCare team" className="mb-4" />
          <p className={`text-base ${TEXT_MUTED} leading-relaxed mb-7 max-w-[600px]`}>
            Are you a compassionate, dedicated caregiver looking for a rewarding career? MintexCare is always looking for qualified home health aides, certified nursing assistants, and licensed practical nurses to join our growing team.
          </p>
          <ul className={`grid sm:grid-cols-2 gap-x-8 rounded-3xl ${CARD} px-5 py-1 mb-8 max-w-[600px]`}>
            {benefits.map((b, i) => (
              <li key={b} className={`flex items-center gap-3 py-3.5 text-[15px] font-semibold ${TEXT_INK} ${i < benefits.length - 2 ? `border-b ${LINE}` : `border-b sm:border-b-0 ${LINE} last:border-b-0`}`}>
                <Check className="h-4 w-4 text-primary shrink-0" strokeWidth={2.5} aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>
          <PillLink to="/careers">Apply Now</PillLink>
        </div>

        {/* ── Photo ── */}
        <div className="order-1 md:order-2">
          <div className={`rounded-[32px] p-2 ${CARD} ${PHOTO_SHADOW}`}>
            <img
              src={siteImages.careers}
              alt="Healthcare team members"
              className="rounded-[26px] w-full object-cover h-[260px] md:h-[444px]"
              loading="lazy"
            />
          </div>
        </div>

      </div>
    </div>
  </section>
  );
};

export default CareersSection;
