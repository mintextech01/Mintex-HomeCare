import { Benefit } from "./BenefitsData";
import { CARD, ICON_CIRCLE, TEXT_INK, TEXT_MUTED } from "@/components/site/ui";

interface BenefitCardProps {
  benefit: Benefit;
  delay?: number;
}

/**
 * Design audit: one benefit as an open list cell (hairline below) with a plain blue icon —
 * was a white rounded card with an icon square and a scroll fade. `delay` kept for callers.
 */
export function BenefitCard({ benefit }: BenefitCardProps) {
  const IconComponent = benefit.icon;

  return (
    <div className={`h-full flex flex-col rounded-2xl ${CARD} p-5 md:p-6`}>
      <span className={`${ICON_CIRCLE} h-11 w-11 mb-4`}><IconComponent className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" /></span>

      <h3 className={`text-base md:text-[17px] font-bold ${TEXT_INK} mb-1.5 leading-snug`}>
        {benefit.title}
      </h3>

      <p className={`text-sm ${TEXT_MUTED} leading-relaxed flex-1`}>
        {benefit.description}
      </p>
    </div>
  );
}
