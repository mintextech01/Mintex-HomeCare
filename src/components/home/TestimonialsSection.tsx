import { useState } from "react";
import { Link } from "react-router-dom";
import { Star, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { useAdmin, type Testimonial } from "@/contexts/AdminContext";
import { storyLabel, displayName, byline } from "@/lib/testimonials";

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
      className={`${large ? "h-12 w-12 text-lg" : "h-10 w-10 text-base"} rounded-full bg-accent text-primary flex items-center justify-center flex-shrink-0 font-serif font-bold`}
      aria-hidden="true"
    >
      {t.name.charAt(0)}
    </div>
    <div className="min-w-0">
      <p className="font-serif font-bold text-foreground text-base leading-tight">{displayName(t)}</p>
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
          <div>
            {/* Label hidden per audit: <div className="el-eyebrow mb-3">Testimonials</div> */}
            <h2 className="text-3xl md:text-[2.625rem] font-serif font-bold text-foreground leading-snug mb-3">
              What families say about us
            </h2>
            <p className="text-base text-muted-foreground font-sans leading-relaxed max-w-xl">
              Real stories from the families we have had the privilege of serving every day.
            </p>
          </div>

          <div className="flex items-center gap-6 self-start md:self-auto">
            {pages > 1 && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => go(safePage - 1)}
                  className="h-12 w-12 rounded-full border border-border bg-background flex items-center justify-center text-foreground transition-colors duration-200 hover:border-primary hover:text-primary"
                  aria-label="Previous reviews"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="text-sm font-sans font-semibold text-muted-foreground tabular-nums">
                  {safePage + 1} / {pages}
                </span>
                <button
                  onClick={() => go(safePage + 1)}
                  className="h-12 w-12 rounded-full border border-border bg-background flex items-center justify-center text-foreground transition-colors duration-200 hover:border-primary hover:text-primary"
                  aria-label="Next reviews"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
            <Link to="/reviews" className="el-link group">
              Read All Reviews <ArrowRight className="h-4 w-4 flex-shrink-0 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {shown.length === 0 ? (
          /* No reviews yet — same message as before, without the box */
          <div className="border-t border-border pt-8 max-w-xl">
            <p className="text-xl font-serif font-bold text-foreground mb-2">Family stories are on their way</p>
            <p className="text-muted-foreground font-sans leading-relaxed">
              We're gathering reviews from the families we care for. Until then, see why families trust MintexCare.
            </p>
            <Link to="/about/why-mintexcare" className="el-link group mt-3">
              Why Families Trust Us <ArrowRight className="h-4 w-4 flex-shrink-0 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        ) : (
          <ul className="grid md:grid-cols-3 border-t border-border">
            {shown.map((t, i) => (
              <li
                key={`${safePage}-${i}`}
                className={[
                  "flex flex-col pt-9 pb-2 md:pb-0 md:px-10",
                  i === 0 ? "md:pl-0" : "border-t md:border-t-0 md:border-l border-border pt-9",
                  i === shown.length - 1 ? "md:pr-0" : "",
                ].join(" ")}
              >
                <figure className="flex flex-col h-full pb-9 md:pb-2">
                  {/* quote mark + stars on one line */}
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <span aria-hidden="true" className="font-serif font-bold text-primary/90 leading-none text-[4rem] h-8 -mt-1 select-none">
                      &ldquo;
                    </span>
                    <div className="flex flex-col items-end gap-1.5 pt-1">
                      <Stars rating={t.rating} />
                      <span className="text-xs font-sans font-bold uppercase tracking-wider text-primary">{storyLabel(t)}</span>
                    </div>
                  </div>

                  <blockquote className="text-foreground text-[1.0625rem] md:text-lg font-sans leading-relaxed mb-8 flex-1">
                    "{t.text}"
                  </blockquote>

                  <figcaption className="pt-5 border-t border-border/70">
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
