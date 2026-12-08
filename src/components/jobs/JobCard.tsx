import { motion } from "@/lib/motion";
import { ArrowRight, Briefcase, MapPin, Clock } from "lucide-react";
import { Job, formatPay } from "@/types/job";
import { Link } from "react-router-dom";
import { jobUrl } from "@/data/careers";
import { ROW_CARD, ICON_CIRCLE, LINE, TEXT_INK, TEXT_MUTED } from "@/components/site/ui";

interface JobCardProps {
  job: Job;
  onDetailsClick: (job: Job) => void;
  onApplyClick: (job: Job) => void;
  delay?: number;
}

// `delay` stays in the props for callers, but cards no longer appear one by one.
// Homepage card style: icon circle + type pill, bold title, details, then a hairline and the actions.
export function JobCard({ job, onDetailsClick, onApplyClick }: JobCardProps) {
  return (
    <motion.div className="h-full">
      <div
        className={`group h-full flex flex-col rounded-2xl p-5 md:p-6 cursor-pointer ${ROW_CARD}`}
        onClick={() => onDetailsClick(job)}
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <span className={`${ICON_CIRCLE} h-12 w-12`}>
            <Briefcase className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="flex flex-wrap justify-end gap-1.5">
            {job.featured && (
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary text-white">Featured</span>
            )}
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)] text-primary">
              {job.employmentType}
            </span>
          </div>
        </div>

        <h3 className={`text-lg font-bold leading-snug line-clamp-2 mb-2 ${TEXT_INK} group-hover:text-primary transition-colors`}>
          {/* A real link so the job page is crawlable; the whole card is clickable too. */}
          {job.slug
            ? <Link to={jobUrl(job.slug)} onClick={e => e.stopPropagation()}>{job.title}</Link>
            : job.title}
        </h3>

        <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-sm ${TEXT_MUTED} mb-3`}>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            {job.location}
          </span>
          {job.salaryRange && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              {formatPay(job.salaryRange)}
            </span>
          )}
        </div>

        <p className={`text-sm ${TEXT_MUTED} line-clamp-3 leading-relaxed flex-1`}>{job.description}</p>

        <div className={`mt-5 pt-4 border-t ${LINE} flex items-center justify-between gap-3`}>
          <button
            type="button"
            className="group/apply inline-flex items-center gap-2 rounded-full bg-primary pl-5 pr-1.5 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#173F75]"
            onClick={(e) => { e.stopPropagation(); onApplyClick(job); }}
          >
            Apply Now
            <span className="grid place-items-center h-7 w-7 rounded-full bg-white text-primary">
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/apply:translate-x-0.5" />
            </span>
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-4"
            onClick={(e) => { e.stopPropagation(); onDetailsClick(job); }}
          >
            View details <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
