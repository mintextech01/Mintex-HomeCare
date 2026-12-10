import { useState } from "react";
import { Link } from "react-router-dom";
import { Star, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { useAdmin, type Testimonial } from "@/contexts/AdminContext";
import { storyLabel, displayName, byline } from "@/lib/testimonials";
import { SectionHead, CARD, LINE, TEXT_INK, TEXT_MUTED } from "@/components/site/ui";

/** Reviews shown side by side at once (paged in groups of this size when there are more). */
const PER_PAGE = 3;

const Stars = ({ rating, size = "h-4 w-4" }: { rating: number; size?: string }) => (
  <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
    {Array.from({ length: 5 }).map((_, s) => (
      <Star key={s} className={`${size} ${s < rating ? "fill-amber-400 text-amber-400" : "fill-border text-border"}`} />
    ))}
  </div>
);

/** Name, byline and the (unchanged) Verified mark — kept together under the quote. */
const Author = ({ t, large = false }: { t: Testimonial; large?: boolean }) => (
  <div className="flex items-center gap-3.5">
    <div
      className={`${large ? "h-12 w-12 text-lg" : "h-10 w-10 text-base"} rounded-full bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)] text-primary flex items-center justify-center flex-shrink-0 font-bold`}
      aria-hidden="true"
    >
      {t.name.charAt(0)}
    </div>
    <div className="min-w-0">
      <p className={`font-bold ${TEXT_INK} text-base leading-tight`}>{displayName(t)}</p>
      <p className="text-sm text-muted-foreground font-sans leading-snug mt-0.5 flex flex-wrap items-center gap-x-2">
        {byline(t) && <span>{byline(t)}</span>}
        {byline(t) && <span aria-hidden="true" className="text-border">|</span>}
        <span className="inline-flex items-center gap-1 text-foreground/80 font-semibold">
          <svg viewBox="0 0 12 12" className="h-3 w-3 flex-shrink-0" fill="none" aria-hidden="true">
            <circle cx="6" cy="6" r="5.5" fill="hsl(160 84% 34%)" />
            <path d="M3 6l2 2 4-4" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Verified
        </span>
      </p>
    </div>
  </div>
);

/**
 * Audit Phase 1: three reviews side by side in open columns split by hairlines (owner preferred
 * this over a featured-quote layout). Each column: blue quote mark + stars, the quote, then the
 * author under a short divider. Replaces the one-at-a-time slider. No scroll fades, no sliding.
 * Label "Testimonials" hidden (kept in a comment).
 * Unchanged (Phase 2, needs the owner's OK): review text, names, bylines, letter avatar, "Verified".
 */
const TestimonialsSection = () => {
  const { testimonials } = useAdmin();
  const [page, setPage] = useState(0);

  const pages = Math.max(1, Math.ceil(testimonials.length / PER_PAGE));
  const safePage = Math.min(page, pages - 1);
  const shown = testimonials.slice(safePage * PER_PAGE, safePage * PER_PAGE + PER_PAGE);
  const go = (next: number) => setPage((next + pages) % pages);

  return (
    <section className="py-14 md:py-20">
      <div className="container mx-auto px-6 md:px-10">

        {/* ── Header: heading left, link + paging right ── */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 md:mb-12">
          <SectionHead
            badge="Testimonials"
            light="What New Jersey families"
            bold="tell us"
            intro="Real stories from the families we have had the privilege of serving every day."
            className="mb-0"
          />

          <div className="flex items-center gap-6 self-start md:self-auto">
            {pages > 1 && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => go(safePage - 1)}
                  className={`h-12 w-12 rounded-full ${CARD} flex items-center justify-center ${TEXT_INK} transition-colors duration-200 hover:border-primary/50 hover:text-primary`}
                  aria-label="Previous reviews"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="text-sm font-sans font-semibold text-muted-foreground tabular-nums">
                  {safePage + 1} / {pages}
                </span>
                <button
                  onClick={() => go(safePage + 1)}
                  className={`h-12 w-12 rounded-full ${CARD} flex items-center justify-center ${TEXT_INK} transition-colors duration-200 hover:border-primary/50 hover:text-primary`}
                  aria-label="Next reviews"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
            <Link to="/reviews" className="group inline-flex items-center gap-1.5 text-[15px] font-semibold text-primary">
              Read All Reviews <ArrowRight className="h-4 w-4 flex-shrink-0" />
            </Link>
          </div>
        </div>

        {shown.length === 0 ? (
          /* No reviews yet — same message as before, without the box */
          <div className={`rounded-2xl ${CARD} p-6 md:p-8 max-w-xl`}>
            <p className={`text-xl font-bold ${TEXT_INK} mb-2`}>Family stories are on their way</p>
            <p className={`${TEXT_MUTED} leading-relaxed`}>
              We're gathering reviews from the families we care for. Until then, see why families trust MintexCare.
            </p>
            <Link to="/about/why-mintexcare" className="group inline-flex items-center gap-1.5 text-[15px] font-semibold text-primary mt-3">
              Why Families Trust Us <ArrowRight className="h-4 w-4 flex-shrink-0" />
            </Link>
          </div>
        ) : (
          <ul className="grid md:grid-cols-3 gap-4 md:gap-5">
            {shown.map((t, i) => (
              <li key={`${safePage}-${i}`} className={`flex flex-col rounded-2xl ${CARD} p-6 md:p-7`}>
                <figure className="flex flex-col h-full">
                  {/* quote mark + stars on one line */}
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <span aria-hidden="true" className="font-bold text-primary/90 leading-none text-[4rem] h-8 -mt-1 select-none">
                      &ldquo;
                    </span>
                    <div className="flex flex-col items-end gap-1.5 pt-1">
                      <Stars rating={t.rating} />
                      <span className="text-xs font-bold uppercase tracking-wider text-primary">{storyLabel(t)}</span>
                    </div>
                  </div>

                  <blockquote className={`${TEXT_INK} text-base md:text-[17px] leading-relaxed mb-6 flex-1`}>
                    "{t.text}"
                  </blockquote>

                  <figcaption className={`pt-5 border-t ${LINE}`}>
                    <Author t={t} />
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        )}

      </div>
    </section>
  );
};

export default TestimonialsSection;
