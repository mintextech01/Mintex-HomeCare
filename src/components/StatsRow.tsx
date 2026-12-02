import type { LucideIcon } from "lucide-react";

/** `icon` is optional: shown as a plain blue icon (no tile) above the number when given. Home passes none. */
export type Stat = { icon?: LucideIcon; value: string; label: string };

/**
 * Key numbers as an open "facts line" (design audit): a strip between two hairlines with thin
 * dividers, optional plain icon, big blue number over a grey label. No rounded card, no icon tiles, no scroll fade.
 * Used on Home (StatsSection), About, Services and Trust.
 */
const StatsRow = ({ stats, className = "" }: { stats: Stat[]; className?: string }) => (
  <ul className={`grid grid-cols-2 lg:grid-cols-4 border-y border-border ${className}`}>
    {stats.map(({ icon: Icon, value, label }, i) => (
      <li
        key={label}
        className={[
          "py-6 md:py-7 pr-4 lg:px-8 text-left",
          i % 2 === 1 ? "pl-4 border-l border-border" : "",
          i >= 2 ? "border-t border-border lg:border-t-0" : "",
          i === 2 ? "lg:border-l" : "",
          i === 0 ? "lg:pl-0" : "",
        ].join(" ")}
      >
        {Icon && <Icon className="h-6 w-6 text-primary mb-3" strokeWidth={1.75} aria-hidden="true" />}
        <p className="text-3xl md:text-4xl font-serif font-bold text-primary leading-none">{value}</p>
        <p className="text-base text-muted-foreground leading-snug mt-2">{label}</p>
      </li>
    ))}
  </ul>
);

export default StatsRow;
