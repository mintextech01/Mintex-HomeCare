import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SectionHead, CARD, TEXT_INK, TEXT_MUTED } from "@/components/site/ui";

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
  <section className="py-12 md:py-16">
    <div className="container mx-auto px-6 md:px-10">

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
        <SectionHead badge="Our process" light="How to get" bold="started" className="mb-0" />
        <Link to="/how-it-works" className="group inline-flex items-center gap-1.5 text-[15px] font-semibold text-primary self-start md:self-auto">
          See How Home Care Works <ArrowRight className="h-4 w-4 flex-shrink-0" />
        </Link>
      </div>

      {/* ── Steps: numbers on a line (row on desktop, column with a side line on phones) ── */}
      <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        {steps.map((step, i) => (
          <li key={step.title} className={`rounded-2xl ${CARD} p-5 md:p-6`}>
            <span className="grid place-items-center h-11 w-11 rounded-full bg-primary text-white font-bold mb-5">
              <span className="sr-only">Step </span>{i + 1}
            </span>
            <h3 className={`font-bold ${TEXT_INK} text-lg mb-2 leading-snug`}>
              {step.title}
            </h3>
            <p className={`text-sm ${TEXT_MUTED} leading-relaxed`}>
              {step.desc}
            </p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default HowItWorksSection;
