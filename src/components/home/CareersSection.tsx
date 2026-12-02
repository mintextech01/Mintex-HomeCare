import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { useAdmin } from "@/contexts/AdminContext";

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
  <section className="py-14 md:py-20">
    <div className="container mx-auto px-6 md:px-10">
      <div className="grid md:grid-cols-[7fr_5fr] gap-10 lg:gap-16 items-center">

        {/* ── Text ── */}
        <div className="order-2 md:order-1">
          {/* Label hidden per audit: <div className="el-eyebrow mb-3">Join us</div> */}
          <h2 className="text-3xl md:text-[2.625rem] font-serif font-bold text-foreground mb-4 leading-tight">Join the MintexCare team</h2>
          <p className="text-base text-muted-foreground leading-relaxed mb-7 font-sans max-w-[600px]">
            Are you a compassionate, dedicated caregiver looking for a rewarding career? MintexCare is always looking for qualified home health aides, certified nursing assistants, and licensed practical nurses to join our growing team.
          </p>
          <ul className="grid sm:grid-cols-2 gap-x-8 border-t border-border mb-8 max-w-[600px]">
            {benefits.map((b) => (
              <li key={b} className="flex items-center gap-3 py-3.5 border-b border-border text-base font-semibold text-foreground font-sans">
                <Check className="h-4 w-4 text-primary shrink-0" strokeWidth={2.5} aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>
          <Link to="/careers" className="el-btn-primary group">
            Apply Now <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* ── Photo ── */}
        <div className="order-1 md:order-2">
          <img
            src={siteImages.careers}
            alt="Healthcare team members"
            className="rounded-md w-full object-cover h-[260px] md:h-[460px]"
            loading="lazy"
          />
        </div>

      </div>
    </div>
  </section>
  );
};

export default CareersSection;
