import { Link } from "react-router-dom";
import { Phone, ShieldCheck, ArrowRight, Clock, MapPin, Users, Award, CheckCircle2 } from "lucide-react";
import { motion } from "@/lib/motion";

const ease = [0.22, 1, 0.36, 1] as const;

/* Cut-out portrait (transparent WebP, white background removed) of a front-facing senior lady,
   1020×1600. Her face is centred ~43% across the image. Lives in /public so it keeps its transparency.
   (Previous side-profile portrait: /site-images/hero-lady-v2.webp.) */
const PORTRAIT = "/site-images/hero-senior-lady.webp";
/* Oval fade centred on her head: head, shoulders and crossed arms stay solid, only the very
   bottom dissolves into the shade at the bottom of the card. */
const BODY_FADE =
  "radial-gradient(ellipse 85% 90% at 43% 30%, #000 0%, #000 58%, rgba(0,0,0,0.6) 78%, transparent 100%)";

/* Colour rule for the hero: brand blues only (no extra accent colours). */
const FACTS = [
  { icon: Award, title: "10+ Years", text: "Trusted Experience" },
  { icon: Clock, title: "Mon–Fri, 9–5", text: "Office Hours" },
  { icon: Users, title: "500+", text: "Happy Families" },
];

const TICKS = [
  { icon: ShieldCheck, label: "Licensed & Insured" },
  { icon: MapPin, label: "Based in Edison, NJ" },
  { icon: CheckCircle2, label: "Serving All of New Jersey" },
];

/* ─── section ──────────────────────────────────────────────────────────────── */
/*
 * "Healynx" style hero in MintexCare blues (desktop):
 *   ┌────────────────────────────────────┬──────────────────────────────────┐
 *   │                                ◜ lady ◝  white panel: pill + copy   │
 *   │  Compassionate                (cut-out,                              │
 *   │  HOME CARE                     centred, └────────────────────────────┤
 *   │  in New Jersey                 in front)            ✓ ✓ ✓ ticks      │
 *   │  [white CTA]   [facts card]                         [blue call pill] │
 *   └───────────────────────────────────────────────────────────────────────┘
 *   white (bottom-left) ─────── pale mist ─────── soft Mintex blue (top-right)
 *
 * Phones/tablets: the same pieces stacked (title, CTA, lady, panel, ticks, call, facts).
 */
const HeroSection = () => {
  return (
    <section className="relative overflow-hidden">
      {/* Full-bleed: the hero fills the first screen edge to edge, from under the fixed header to the
          bottom of the window (no side gaps, no rounded corners). */}
      <div className="w-full pt-[80px] lg:pt-32 pb-14 md:pb-20">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, ease }}
          className="relative isolate overflow-hidden
                     hero-mx
                     bg-[linear-gradient(180deg,#FFFFFF_0%,#F4F8FD_45%,#E4EDF8_100%)]
                     lg:bg-[linear-gradient(30deg,#FFFFFF_0%,#F6F9FD_35%,#E9F0F9_65%,#D3E1F3_100%)]
                     dark:bg-[linear-gradient(180deg,#0E1013_0%,#14171B_55%,#1A1F26_100%)]
                     dark:lg:bg-[linear-gradient(30deg,#0E1013_0%,#121519_40%,#171B21_70%,#1F2631_100%)]
                     px-5 pt-10 pb-8 sm:px-8 lg:p-0 lg:h-[calc(100svh-128px)] lg:min-h-[620px] lg:max-h-[960px]"
        >
          {/* White fade along the top edge so the hero flows straight out of the white header
              (no visible seam line). Light mode only — the dark header is already the same tone. */}
          <div
            aria-hidden
            className="pointer-events-none absolute -z-10 inset-x-0 top-0 h-[180px] lg:h-[260px] dark:hidden
                       bg-[linear-gradient(to_bottom,#FFFFFF_0%,rgba(255,255,255,0.85)_35%,rgba(255,255,255,0)_100%)]"
          />
          {/* Same white fade along the bottom edge, so the hero melts into the white page and the
              photo band below (no hard line). */}
          <div
            aria-hidden
            className="pointer-events-none absolute -z-10 inset-x-0 bottom-0 h-[160px] lg:h-[220px] dark:hidden
                       bg-[linear-gradient(to_top,#FFFFFF_0%,rgba(255,255,255,0.85)_30%,rgba(255,255,255,0)_100%)]"
          />
          {/* Soft light behind her head … */}
          <div
            aria-hidden
            className="pointer-events-none absolute -z-10 left-1/2 -translate-x-1/2 top-[38%] lg:top-[8%] h-[50%] lg:h-[60%] w-[80%] lg:w-[34%] rounded-full
                       bg-[radial-gradient(closest-side,rgba(42,102,176,0.14),rgba(42,102,176,0))]
                       dark:bg-[radial-gradient(closest-side,rgba(255,255,255,0.05),rgba(255,255,255,0))] blur-2xl"
          />
          {/* … and a deep dark shade at the bottom centre that her body melts into (like the reference). */}
          <div
            aria-hidden
            className="pointer-events-none absolute -z-10 inset-x-0 bottom-0 h-[70%] hidden lg:block
                       bg-[radial-gradient(ellipse_45%_75%_at_50%_100%,rgba(255,255,255,0.9)_0%,rgba(255,255,255,0.5)_45%,rgba(255,255,255,0)_100%)]
                       dark:bg-[radial-gradient(ellipse_45%_75%_at_50%_100%,rgba(14,16,19,0.92)_0%,rgba(14,16,19,0.55)_45%,rgba(14,16,19,0)_100%)]"
          />

          {/* ── Title + main CTA (left) ── */}
          <div className="relative z-30 lg:absolute lg:left-12 xl:left-16 lg:top-[17%]">
            <motion.h1
              data-keep-breaks
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease }}
              className="text-[2.4rem] sm:text-[3.4rem] lg:text-[2.25rem] xl:text-[3rem] 2xl:text-[3.75rem]
                         font-light text-[#0F2A4F] dark:text-white leading-[1.12] tracking-[-0.01em] mb-8"
            >
              Compassionate
              {" "}<br />
              {/* Hand-drawn soft-blue underline under "Home Care" (a little human touch). */}
              <span className="relative inline-block font-bold text-primary">
                Home Care
                <svg
                  aria-hidden
                  viewBox="0 0 300 24"
                  preserveAspectRatio="none"
                  className="absolute left-0 -bottom-[0.18em] w-full h-[0.32em] text-primary/30 dark:text-primary/50"
                >
                  <path
                    d="M4 16 C 60 6, 120 4, 180 9 S 270 14, 296 7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              {" "}<br />
              <span className="italic font-extralight">in New Jersey</span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25, ease }}
            >
              <Link
                to="/free-consultation"
                className="group inline-flex items-center justify-center gap-3 min-h-12 rounded-full bg-primary pl-5 sm:pl-6 pr-2 py-2
                           whitespace-nowrap text-[14px] sm:text-[15px] font-semibold text-white shadow-lg transition-colors hover:bg-[#173F75]
                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Request a Free Consultation
                <span className="grid place-items-center h-9 w-9 rounded-full bg-[#FFFFFF] text-primary">
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </motion.div>
          </div>

          {/* ── Lady cut-out: centred, standing on the bottom edge, in front of the white panel ── */}
          {/* Her body is centred in the image, so the box is shifted -50% to put her exactly in the
              horizontal centre of the hero. The bottom of her body fades out into the shade. */}
          <div className="relative z-20 mt-6 flex justify-center pointer-events-none select-none
                          lg:absolute lg:bottom-0 lg:left-1/2 lg:mt-0 lg:block lg:h-[80%] xl:h-[96%] 2xl:h-[97%]">
            <div className="h-full lg:-translate-x-1/2">
            <motion.div
              aria-hidden
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2, ease }}
              style={{ maskImage: BODY_FADE, WebkitMaskImage: BODY_FADE }}
              className="relative h-[400px] sm:h-[480px] lg:h-full"
            >
              <img
                src={PORTRAIT}
                alt=""
                className="block h-full w-auto max-w-none [filter:contrast(1.03)]"
                width={1020}
                height={1600}
                loading="eager"
                decoding="async"
                {...{ fetchpriority: "high" }}
              />
              {/* Darker lower body so she sinks into the navy at the bottom (shaded inside her outline only). */}
              <div
                className="absolute inset-0 bg-[linear-gradient(to_top,rgba(255,255,255,0.85)_0%,rgba(255,255,255,0)_28%)]
                           dark:bg-[linear-gradient(to_top,rgba(14,16,19,0.85)_0%,rgba(14,16,19,0)_28%)]"
                style={{
                  maskImage: `url(${PORTRAIT})`,
                  WebkitMaskImage: `url(${PORTRAIT})`,
                  maskSize: "100% 100%",
                  WebkitMaskSize: "100% 100%",
                }}
              />
            </motion.div>
            </div>
          </div>

          {/* ── White panel (top-right) ──
              Starts at the centre line, right behind her head, and is only as tall as its content.
              The text starts just past her arm: left padding = her arm's reach right of the centre
              line (≈ 0.255 × image height, image height = 80% / 96% / 97% of the card) + a gap. */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease }}
            className="relative z-30 lg:z-10 rounded-3xl bg-[#FFFFFF] dark:bg-[#1B1F25] p-6 shadow-xl border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]
                       lg:absolute lg:top-6 lg:left-1/2 lg:right-6 lg:rounded-[32px] lg:shadow-[0_24px_60px_-24px_rgba(15,42,79,0.22)]
                       lg:py-10 xl:py-12 lg:pr-8 xl:pr-14
                       lg:pl-[calc(clamp(620px,100svh_-_128px,960px)*0.21_+_40px)]
                       xl:pl-[calc(clamp(620px,100svh_-_128px,960px)*0.25_+_64px)]
                       2xl:pl-[calc(clamp(620px,100svh_-_128px,960px)*0.25_+_72px)]"
          >
            <div className="max-w-[540px]">
              <div className="inline-flex items-center whitespace-nowrap rounded-full border border-primary/25 bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)] px-3 xl:px-4 py-1.5 mb-5 text-[11px] xl:text-xs font-semibold text-primary">
                Trusted Home Care · Edison, NJ
              </div>
              {/* Same words; key phrases only styled (bold italic blue) like the reference. */}
              <p className="text-[#5B6470] dark:text-[#B4BFCD] text-[15px] xl:text-[17px] 2xl:text-lg leading-relaxed">
                MintexCare provides{" "}
                <em className="font-semibold text-primary">trusted, personalized in-home care</em>{" "}
                that helps your loved ones live{" "}
                <em className="font-semibold text-primary">safely, comfortably, and independently</em>{" "}
                — with dignity every step of the way.
              </p>
              <ul className="mt-6 pt-5 border-t border-[#E3E8EF] dark:border-[rgba(255,255,255,0.1)] flex flex-col gap-2.5">
                {TICKS.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-center gap-2 text-sm font-medium text-[#22272E] dark:text-[#E6ECF3] whitespace-nowrap">
                    <Icon className="h-4 w-4 shrink-0 text-primary" />
                    {label}
                  </li>
                ))}
              </ul>
            {/* Navy call pill inside the panel (keeps the bottom-right corner free for the
                site's floating chat / accessibility buttons). */}
            <div className="mt-7">
            <a
              href="tel:+17322685112"
              className="group inline-flex items-center justify-center gap-3 min-h-12 rounded-full bg-[#0F2A4F] dark:bg-primary pl-5 sm:pl-6 pr-2 lg:pr-5 xl:pr-2 py-2
                         whitespace-nowrap text-[14px] sm:text-[15px] lg:text-[13px] xl:text-[15px] font-semibold text-white shadow-lg transition-colors hover:bg-[#173F75]
                         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Phone className="h-4 w-4" />
              Call Us: (732) 268-5112
              <span className="grid lg:hidden xl:grid place-items-center h-9 w-9 rounded-full bg-[#FFFFFF] text-primary">
                <ArrowRight className="h-4 w-4" />
              </span>
            </a>
            </div>
            </div>
          </motion.div>

          {/* ── Facts card (bottom-left): solid white, no glass ── */}
          <motion.ul
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease }}
            className="relative z-30 mt-6 grid grid-cols-3 lg:grid-cols-1 divide-x lg:divide-x-0 lg:divide-y divide-[#E3E8EF] dark:divide-[rgba(255,255,255,0.08)]
                       rounded-3xl bg-[#FFFFFF] dark:bg-[#1B1F25] shadow-xl border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]
                       lg:mt-0 lg:absolute lg:left-12 xl:left-16 lg:bottom-10 lg:w-[250px]"
          >
            {FACTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex flex-col lg:flex-row lg:items-center gap-1 lg:gap-3 p-3 sm:p-4 lg:px-5 lg:py-3.5">
                <span className="grid place-items-center h-8 w-8 rounded-full bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)] text-primary shrink-0">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="flex flex-col">
                  <span className="text-[15px] sm:text-base font-bold text-[#22272E] dark:text-white leading-tight lg:whitespace-nowrap">{title}</span>
                  <span className="text-xs text-[#5B6470] dark:text-[#9AA6B5]">{text}</span>
                </span>
              </li>
            ))}
          </motion.ul>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
