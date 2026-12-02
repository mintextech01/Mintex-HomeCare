import { Benefit } from "./BenefitsData";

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
    <div className="h-full flex flex-col py-7 border-b border-border">
      <IconComponent className="w-7 h-7 text-primary mb-4" strokeWidth={1.75} aria-hidden="true" />

      <h3 className="text-lg font-bold text-foreground mb-2 leading-tight font-serif">
        {benefit.title}
      </h3>

      <p className="text-sm text-muted-foreground leading-relaxed flex-1 font-body">
        {benefit.description}
      </p>
    </div>
  );
}
