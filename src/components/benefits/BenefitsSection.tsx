import AnimatedSection from "@/components/AnimatedSection";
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
    <section className="py-14 md:py-20 bg-surface">
      <div className="container mx-auto px-6 md:px-10">
        {/* Header */}
        {/* Design audit: heading left with the description beside it; label hidden (kept here):
            <div className="el-eyebrow mb-3">Why join us</div> */}
        <div className="grid lg:grid-cols-2 gap-3 lg:gap-14 items-end mb-8 md:mb-10">
          <h2 className="heading-h2 text-balance">
            {title} {subtitle}
          </h2>
          <p className="body-text text-muted-foreground lg:pb-1">
            {description}
          </p>
        </div>

        {/* Benefits: open list in columns with hairlines (were white cards) */}
        <AnimatedSection>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-10 border-t border-border">
            {benefitsData.map((benefit, idx) => (
              <BenefitCard key={benefit.id} benefit={benefit} delay={idx * 0.05} />
            ))}
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}
