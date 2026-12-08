import { SectionHead } from "@/components/site/ui";
import { BenefitCard } from "./BenefitCard";
import { benefitsData } from "./BenefitsData";

interface BenefitsSectionProps {
  title?: string;
  subtitle?: string;
  description?: string;
}

export function BenefitsSection({
  title = "Why work with",
  subtitle = "MintexCare?",
  description = "Join a team that values compassion, dedication, and professional growth. At MintexCare, you'll make a meaningful difference in people's lives every day.",
}: BenefitsSectionProps) {
  return (
    <section className="pt-8 pb-12 md:pt-10 md:pb-16">
      <div className="container mx-auto px-6 md:px-10">
        {/* Header */}
        {/* Design audit: heading left with the description beside it; label hidden (kept here):
            <div className="el-eyebrow mb-3">Why join us</div> */}
        <SectionHead badge="Why join us" light={title} bold={subtitle} intro={description} />

        {/* Benefits: open list in columns with hairlines (were white cards) */}
        <div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {benefitsData.map((benefit, idx) => (
              <BenefitCard key={benefit.id} benefit={benefit} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
