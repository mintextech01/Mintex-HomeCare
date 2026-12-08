import { SplitSection, RowGrid, RowCard } from "@/components/site/ui";
import { benefitsData } from "./BenefitsData";

interface BenefitsSectionProps {
  title?: string;
  subtitle?: string;
  description?: string;
}

/**
 * "Why work with MintexCare?" in the homepage section layout: heading block on the left (sticky on
 * desktop), the benefits as homepage cards (icon left, title, text) in two columns on the right.
 */
export function BenefitsSection({
  title = "Why work with",
  subtitle = "MintexCare?",
  description = "Join a team that values compassion, dedication, and professional growth. At MintexCare, you'll make a meaningful difference in people's lives every day.",
}: BenefitsSectionProps) {
  return (
    <SplitSection badge="Why join us" light={title} bold={subtitle} intro={description} className="pt-8 pb-12 md:pt-10 md:pb-16">
      <RowGrid>
        {benefitsData.map(benefit => (
          <li key={benefit.id}>
            <RowCard icon={benefit.icon} title={benefit.title} text={benefit.description} />
          </li>
        ))}
      </RowGrid>
    </SplitSection>
  );
}
