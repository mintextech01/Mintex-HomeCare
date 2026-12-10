import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { COUNTIES } from "@/data/areas";
import { SectionHead, PillLink, CARD, LINE, TEXT_INK, TEXT_MUTED } from "@/components/site/ui";

/**
 * Audit Phase 1: a directory, not a cloud of pills. Heading, intro and the two links sit on the
 * left; the 21 counties are a plain three-column index on the right (hairline under each, blue
 * arrow on hover). No pin icons, no rounded chips, no scroll fades. Label "Coverage" hidden
 * (kept in a comment). Wording unchanged. A real NJ county map is a Phase 3 item.
 */
const ServiceAreasSection = () => (
  <section className="py-12 md:py-16">
    <div className="container mx-auto px-6 md:px-10">
      <div className="grid lg:grid-cols-[2fr_3fr] gap-10 lg:gap-14 items-center">

        {/* ── Left: heading + links ── */}
        <div>
          <SectionHead
            badge="Coverage"
            light="Home care in all 21"
            bold="New Jersey counties"
            intro="From Bergen to Cape May, and of course right here in Middlesex County. Choose your county to see the towns we serve:"
            className="mb-7"
          />

          <PillLink to="/areas-we-serve">Find your town</PillLink>
          <p className={`text-sm ${TEXT_MUTED} mt-5`}>
            Don't see it listed?{" "}
            <Link
              to="/contact"
              className="text-primary font-semibold underline underline-offset-4 decoration-primary/50"
            >
              Contact us anyway
            </Link>
            ; we'll tell you honestly if we can help.
          </p>
        </div>

        {/* ── Right: county index ── */}
        <ul className={`grid grid-cols-2 sm:grid-cols-3 gap-x-8 rounded-3xl ${CARD} px-5 md:px-7 py-2`}>
          {COUNTIES.map((c) => (
            <li key={c.slug} className={`border-b ${LINE}`}>
              <Link
                to={`/areas-we-serve/${c.slug}`}
                className="group flex items-center justify-between gap-2 min-h-12 py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
              >
                <span className={`text-[15px] font-semibold ${TEXT_INK} group-hover:text-primary transition-colors`}>
                  {c.name} County
                </span>
                <ArrowRight className="h-4 w-4 text-primary shrink-0 opacity-40 group-hover:opacity-100 transition-opacity" />
              </Link>
            </li>
          ))}
        </ul>

      </div>
    </div>
  </section>
);

export default ServiceAreasSection;
