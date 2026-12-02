import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { FeatureIcon } from "@/components/Feature";

export type PhotoFact = { icon: LucideIcon; title: ReactNode; text?: ReactNode };

/**
 * Short facts shown in a calm row UNDER a photo (icon + bold title + small text),
 * instead of floating badge cards overlapping the image.
 *
 * `plain` (design audit): a plain blue icon instead of the light-blue icon tile. Used on the inner
 * pages; the home hero keeps the tile version because the owner approved the hero as it is.
 */
// `className` replaces the default top margin (mt-6) when given.
const PhotoFacts = ({ facts, className = "mt-6", plain = false }: { facts: PhotoFact[]; className?: string; plain?: boolean }) => (
  <ul className={`flex flex-wrap gap-x-8 gap-y-4 ${className}`}>
    {facts.map(({ icon: Icon, title, text }, i) => (
      <li key={i} className="flex items-center gap-3">
        {plain
          ? <Icon className="h-6 w-6 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
          : <FeatureIcon icon={Icon} size="sm" />}
        <div>
          <p className="text-base font-bold text-foreground leading-snug">{title}</p>
          {text && <p className="text-sm text-muted-foreground leading-snug">{text}</p>}
        </div>
      </li>
    ))}
  </ul>
);

export default PhotoFacts;
