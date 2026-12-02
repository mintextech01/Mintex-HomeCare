import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const steps = [
  {
    title: "Contact Us",
    desc: "Call us or fill out our online form to tell us about your care needs.",
  },
  {
    title: "Free Consultation",
    desc: "We'll schedule a complimentary in-home assessment to understand your requirements.",
  },
  {
    title: "Custom Care Plan",
    desc: "Our team creates a personalized care plan tailored to your loved one's needs.",
  },
  {
    title: "Care Begins",
    desc: "A matched, qualified caregiver starts providing compassionate care at home.",
  },
];

/**
 * Audit Phase 1: the steps are a real sequence, so the number is the design — big blue 1–4 joined
 * by a line, no icon squares, no cards, no "Step N" pills, no scroll fades.
 * Label "Our process" hidden (kept in a comment). Wording unchanged.
 */
const HowItWorksSection = () => (
  <section className="py-14 md:py-20 bg-surface">
    <div className="container mx-auto px-6 md:px-10">

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
        {/* Label hidden per audit: <div className="el-eyebrow mb-3">Our process</div> */}
        <h2 className="text-3xl md:text-[2.625rem] font-serif font-bold text-foreground leading-tight">
          How to get started
        </h2>
        <Link to="/how-it-works" className="el-link group self-start md:self-auto">
          See How Home Care Works <ArrowRight className="h-4 w-4 flex-shrink-0 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* ── Steps: numbers on a line (row on desktop, column with a side line on phones) ── */}
      <ol className="grid lg:grid-cols-4 gap-0 lg:gap-8">
        {steps.map((step, i) => {
          const last = i === steps.length - 1;
          return (
            <li key={step.title} className="relative flex lg:block gap-5 pb-8 lg:pb-0">
              {/* number + connecting line */}
              <div className="flex flex-col lg:flex-row items-center lg:gap-4 lg:mb-5 shrink-0">
                <span className="font-serif font-bold text-primary leading-none text-5xl md:text-6xl w-10 text-center lg:w-auto lg:text-left">
                  <span className="sr-only">Step </span>{i + 1}
                </span>
                {!last && (
                  <span aria-hidden="true" className="flex-1 w-0.5 lg:w-auto lg:h-0.5 mt-3 lg:mt-0 bg-primary/25 rounded-full" />
                )}
              </div>
              <div className="min-w-0 pt-1 lg:pt-0">
                <h3 className="font-serif font-bold text-foreground text-xl mb-2 leading-snug">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground font-sans leading-relaxed max-w-[300px]">
                  {step.desc}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  </section>
);

export default HowItWorksSection;
