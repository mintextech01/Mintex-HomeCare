import { Link } from "react-router-dom";
import { ArrowRight, Phone, type LucideIcon } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

/**
 * Shared building blocks for the inner pages, in the same design language as the homepage
 * (approved on the Services page, 2026-12-02): pill badges, two-tone headings (light navy + bold
 * blue), white cards with the hero's soft shadow, mist icon circles, pill buttons with a white arrow
 * circle, and the hero's white-to-mist gradient. Site fonts (Nunito / Nunito Sans), brand blues only.
 * Explicit hex backgrounds + dark: variants, because `.dark .bg-white` is globally overridden.
 */

export const CARD = "bg-[#FFFFFF] dark:bg-[#1B1F25] border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]";
export const SOFT_SHADOW = "";
export const PANEL_SHADOW = "";
/** Kept for the one framed photo per page. */
export const PHOTO_SHADOW = "shadow-[0_24px_60px_-24px_rgba(15,42,79,0.22)]";
export const CARD_HOVER = "transition-colors hover:border-primary/50";
export const ICON_CIRCLE = "grid place-items-center rounded-full bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)] text-primary shrink-0";
export const DIVIDE = "divide-[#E3E8EF] dark:divide-[rgba(255,255,255,0.08)]";
export const LINE = "border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]";
export const TEXT_INK = "text-[#22272E] dark:text-white";
export const TEXT_MUTED = "text-[#5B6470] dark:text-[#B4BFCD]";
/** Top-of-page background: soft mist fading into white (no visible edge). */
export const HERO_BG = "bg-[linear-gradient(180deg,#F6F9FD_0%,#FFFFFF_100%)] dark:bg-[linear-gradient(180deg,#14171B_0%,#0E1013_100%)]";
/** The homepage hero's diagonal white-to-mist gradient, for CTA panels. */
export const MIST_PANEL = "bg-[linear-gradient(30deg,#FFFFFF_0%,#F6F9FD_40%,#E4EDF8_100%)] dark:bg-[linear-gradient(30deg,#14171B_0%,#171B21_50%,#1F2631_100%)]";

export const Badge = ({ children, className = "mb-5" }: { children: ReactNode; className?: string }) => (
  <div className={`inline-flex items-center whitespace-nowrap rounded-full border border-primary/25 bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)]
                   px-4 py-1.5 text-xs font-semibold text-primary ${className}`}>
    {children}
  </div>
);

/** Two-tone heading: `light` in light navy, `bold` in bold blue. `as` picks h1/h2. */
export const TwoTone = ({
  light, bold, as: Tag = "h2", size = "section", breakLine = false, className = "",
}: {
  light: ReactNode; bold: ReactNode; as?: "h1" | "h2" | "h3";
  size?: "hero" | "section" | "small"; breakLine?: boolean; className?: string;
}) => {
  const style: CSSProperties = {
    fontSize: size === "hero" ? "clamp(2.1rem, 3.6vw, 3.25rem)" : size === "section" ? "clamp(1.9rem, 3vw, 2.6rem)" : "clamp(1.6rem, 2.4vw, 2.1rem)",
  };
  return (
    <Tag className={`font-light text-[#0F2A4F] dark:text-white leading-[1.12] tracking-[-0.01em] ${className}`} style={style}>
      {light}{breakLine ? <br /> : " "}<span className="font-bold text-primary">{bold}</span>
    </Tag>
  );
};

/** Section heading block: optional badge, two-tone title, optional intro under it. */
export const SectionHead = ({
  badge, light, bold, intro, className = "mb-8 md:mb-10", center = false,
}: { badge?: ReactNode; light: ReactNode; bold: ReactNode; intro?: ReactNode; className?: string; center?: boolean }) => (
  <div className={`${center ? "text-center mx-auto" : ""} max-w-2xl ${className}`}>
    {badge && <Badge>{badge}</Badge>}
    <TwoTone light={light} bold={bold} className={intro ? "mb-3" : ""} />
    {intro && <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed`}>{intro}</p>}
  </div>
);

const PILL = `group inline-flex items-center justify-center gap-3 min-h-12 rounded-full bg-primary pl-5 sm:pl-6 pr-2 py-2
              whitespace-nowrap text-[14px] sm:text-[15px] font-semibold text-white shadow-lg transition-colors hover:bg-[#173F75]
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2`;
const ARROW_CHIP = (
  <span className="grid place-items-center h-9 w-9 rounded-full bg-[#FFFFFF] text-primary shrink-0">
    <ArrowRight className="h-4 w-4" />
  </span>
);

/** Blue pill button with the white arrow circle (homepage CTA). */
export const PillLink = ({ to, children, className = "" }: { to: string; children: ReactNode; className?: string }) => (
  <Link to={to} className={`${PILL} ${className}`}>{children}{ARROW_CHIP}</Link>
);

/** Secondary button: white pill with a thin border (pairs with PillLink). */
export const SoftPill = ({ to, children, className = "" }: { to: string; children: ReactNode; className?: string }) => (
  <Link to={to} className={`inline-flex items-center justify-center min-h-12 rounded-full px-6 py-2 text-[15px] font-semibold whitespace-nowrap
                            ${CARD} text-[#0F2A4F] dark:text-white transition-colors hover:border-primary/50 ${className}`}>
    {children}
  </Link>
);

/** Photo in the homepage About frame: white rim, rounded corners, one soft shadow. */
export const Framed = ({ src, alt, ratio = "aspect-[4/5]", eager = false }: { src?: string; alt: string; ratio?: string; eager?: boolean }) => (
  <div className={`rounded-[32px] p-2 ${CARD} ${PHOTO_SHADOW}`}>
    <div className={`rounded-[26px] overflow-hidden ${ratio} bg-[#EEF3FA] dark:bg-[#1B1F25]`}>
      {src && <img src={src} alt={alt} className="w-full h-full object-cover" loading={eager ? "eager" : "lazy"} decoding="async" />}
    </div>
  </div>
);

/** White pill with a navy phone circle (homepage call button). */
export const CallPill = ({ tel, children, className = "" }: { tel: string; children: ReactNode; className?: string }) => (
  <a
    href={`tel:+1${tel}`}
    className={`inline-flex items-center gap-3 min-h-12 rounded-full pl-2 pr-6 py-2 text-[15px] font-semibold whitespace-nowrap
                ${CARD} text-[#0F2A4F] dark:text-white transition-colors hover:border-primary/40 ${className}`}
  >
    <span className="grid place-items-center h-9 w-9 rounded-full bg-[#0F2A4F] dark:bg-primary text-white shrink-0">
      <Phone className="h-4 w-4" />
    </span>
    {children}
  </a>
);

/** The homepage white card's frame + soft shadow + hover lift (Our home care services / Nursing care cards). */
export const ROW_CARD = `bg-[#FFFFFF] dark:bg-[#1B1F25] border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]
  shadow-[0_16px_40px_-24px_rgba(15,42,79,0.18)] transition-all duration-300
  hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_20px_44px_-22px_rgba(15,42,79,0.28)]`;

/**
 * The homepage card: picture (photo) or icon (mist circle) on the left, title + small blue arrow,
 * short text underneath. With `to` the whole card is the link (no separate "Learn more" line);
 * `linkLabel` keeps that wording for screen readers. Without `to` it is a plain card (no arrow).
 */
export const RowCard = ({
  to, title, text, icon: Icon, image, eyebrow, linkLabel, as: Tag = "h3",
}: {
  to?: string; title: ReactNode; text?: ReactNode; icon?: LucideIcon; image?: string; eyebrow?: ReactNode;
  linkLabel?: string; as?: "h2" | "h3" | "h4" | "p";
}) => {
  const body = (
    <>
      {image
        ? <img src={image} alt="" className="h-20 w-20 object-cover shrink-0 rounded-xl" loading="lazy" decoding="async" />
        : Icon && (
          <span className={`${ICON_CIRCLE} h-14 w-14`}>
            <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          </span>
        )}
      <div className="min-w-0 flex-1">
        {eyebrow && <p className="text-xs font-semibold text-primary mb-0.5">{eyebrow}</p>}
        <div className="flex items-center justify-between gap-2 mb-1">
          <Tag className={`font-bold text-base ${TEXT_INK} leading-snug transition-colors ${to ? "group-hover:text-primary" : ""}`}>{title}</Tag>
          {to && <ArrowRight className="h-4 w-4 text-primary shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />}
        </div>
        {text && <p className={`text-[13px] ${TEXT_MUTED} leading-relaxed`}>{text}</p>}
      </div>
    </>
  );
  const cls = `group flex h-full items-center gap-4 rounded-2xl p-4 ${ROW_CARD}`;
  return to
    ? <Link to={to} aria-label={linkLabel} className={`${cls} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}>{body}</Link>
    : <div className={cls}>{body}</div>;
};

/**
 * Homepage section layout: heading block (badge + two-tone title + optional intro) on one side,
 * sticky on desktop; content (usually a 2-column list of RowCards) on the other. `flip` puts the
 * content on the left and the heading on the right. `after` sits under the content (e.g. a PillLink).
 */
export const SplitSection = ({
  badge, light, bold, intro, children, after, flip = false, id, className = "py-12 md:py-16",
}: {
  badge?: ReactNode; light: ReactNode; bold: ReactNode; intro?: ReactNode; children: ReactNode;
  after?: ReactNode; flip?: boolean; id?: string; className?: string;
}) => (
  <section id={id} className={`scroll-mt-28 ${className}`}>
    <div className="container mx-auto px-6 md:px-10">
      <div className={`grid gap-10 lg:gap-14 items-start ${flip ? "lg:grid-cols-[2fr_1fr]" : "lg:grid-cols-[1fr_2fr]"}`}>
        <div className={`lg:sticky lg:top-36 ${flip ? "lg:order-2 lg:ml-auto lg:max-w-sm" : ""}`}>
          {badge && <Badge>{badge}</Badge>}
          <h2
            className={`font-light text-[#0F2A4F] dark:text-white leading-[1.12] tracking-[-0.01em] ${intro ? "mb-4" : ""}`}
            style={{ fontSize: "clamp(2rem, 3.4vw, 3rem)" }}
          >
            {light}<br />
            <span className="font-bold text-primary">{bold}</span>
          </h2>
          {intro && <p className={`text-[15px] ${TEXT_MUTED} leading-relaxed max-w-sm`}>{intro}</p>}
        </div>
        <div className={flip ? "lg:order-1" : ""}>
          {children}
          {after && <div className={`mt-6 flex ${flip ? "justify-end lg:justify-start" : "justify-end"}`}>{after}</div>}
        </div>
      </div>
    </div>
  </section>
);

/** 2-column grid for RowCards (the homepage card grid). */
export const RowGrid = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <ul className={`grid sm:grid-cols-2 gap-3 md:gap-4 ${className}`}>{children}</ul>
);

/** White rounded panel like the homepage hero's right-hand panel. */
export const HERO_PANEL = `rounded-3xl lg:rounded-[32px] bg-[#FFFFFF] dark:bg-[#1B1F25] border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]
  shadow-[0_24px_60px_-24px_rgba(15,42,79,0.22)]`;

/** Breadcrumb in the shared style. Last item is the current page. */
export const Crumbs = ({ items }: { items: { label: ReactNode; to?: string }[] }) => (
  <nav aria-label="Breadcrumb" className={`text-sm ${TEXT_MUTED} mb-6 flex flex-wrap items-center gap-2`}>
    {items.map((it, i) => (
      <span key={i} className="flex items-center gap-2">
        {i > 0 && <span className="opacity-40">/</span>}
        {it.to
          ? <Link to={it.to} className="transition-colors hover:text-primary">{it.label}</Link>
          : <span className={`${TEXT_INK} font-semibold`} aria-current="page">{it.label}</span>}
      </span>
    ))}
  </nav>
);

/**
 * Closing call-to-action, matching the homepage: the soft mist-blue panel (same as the homepage
 * contact form panel), a two-tone heading like the homepage About title, the homepage pill button,
 * and the phone number in bold blue (as in the homepage contact list). No gradient, shadow or motion.
 * `extra` is a small secondary link (e.g. WhatsApp).
 */
export const CtaPanel = ({
  light, bold, text, ctaTo, ctaLabel, tel, phone, note, extra,
}: {
  light: ReactNode; bold: ReactNode; text: ReactNode; ctaTo: string; ctaLabel: ReactNode;
  tel: string; phone: string; note?: ReactNode; extra?: ReactNode;
}) => (
  <div className="rounded-2xl bg-accent px-6 py-10 sm:px-10 md:px-14 md:py-12
                  grid lg:grid-cols-[1fr_auto] gap-8 lg:gap-16 items-center">
    <div className="max-w-2xl">
      <TwoTone light={light} bold={bold} size="small" className="mb-3" />
      <p className={`${TEXT_MUTED} text-base leading-relaxed`}>{text}</p>
    </div>
    <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-start xl:items-center gap-5 sm:gap-8">
      <PillLink to={ctaTo}>{ctaLabel}</PillLink>
      <div>
        <a href={`tel:+1${tel}`} className="inline-flex items-center gap-2 text-xl font-bold text-primary whitespace-nowrap underline-offset-4 hover:underline">
          <Phone className="h-5 w-5" /> {phone}
        </a>
        {note && <p className={`text-sm ${TEXT_MUTED} mt-1`}>{note}</p>}
        {extra && <div className="text-sm mt-1">{extra}</div>}
      </div>
    </div>
  </div>
);
