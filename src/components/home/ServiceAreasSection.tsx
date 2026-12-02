import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { COUNTIES } from "@/data/areas";

/**
 * Audit Phase 1: a directory, not a cloud of pills. Heading, intro and the two links sit on the
 * left; the 12 counties are a plain three-column index on the right (hairline under each, blue
 * arrow on hover). No pin icons, no rounded chips, no scroll fades. Label "Coverage" hidden
 * (kept in a comment). Wording unchanged. A real NJ county map is a Phase 3 item.
 */
const ServiceAreasSection = () => (
  <section className="py-14 md:py-20 bg-surface">
    <div className="container mx-auto px-6 md:px-10">
      <div className="grid lg:grid-cols-[2fr_3fr] gap-10 lg:gap-16 items-start">

        {/* ── Left: heading + links ── */}
        <div>
          {/* Label hidden per audit: <div className="el-eyebrow mb-3">Coverage</div> */}
          <h2 className="text-3xl md:text-[2.625rem] font-serif font-bold text-foreground mb-4 leading-tight">Areas we serve in New Jersey</h2>
          <p className="text-base text-muted-foreground font-sans mb-7 max-w-md">MintexCare provides home care across 12 New Jersey counties. Choose yours to see the towns we serve:</p>

          <Link to="/areas-we-serve" className="el-btn-primary group">
            Find your town <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <p className="text-sm text-muted-foreground font-sans mt-5">
            Don't see your area?{" "}
            <Link
              to="/contact"
              className="text-foreground font-semibold underline underline-offset-4 decoration-primary/50 hover:text-primary transition-colors"
            >
              Contact us
            </Link>
            {" "}— we may still be able to help!
          </p>
        </div>

        {/* ── Right: county index ── */}
        <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 border-t border-border">
          {COUNTIES.map((c) => (
            <li key={c.slug} className="border-b border-border">
              <Link
                to={`/areas-we-serve/${c.slug}`}
                className="group flex items-center justify-between gap-2 min-h-12 py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
              >
                <span className="text-base font-semibold text-foreground font-sans group-hover:text-primary transition-colors">
                  {c.name} County
                </span>
                <ArrowRight className="h-4 w-4 text-primary shrink-0 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition" />
              </Link>
            </li>
          ))}
        </ul>

      </div>
    </div>
  </section>
);

export default ServiceAreasSection;
