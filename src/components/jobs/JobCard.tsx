import { motion } from "@/lib/motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronRight, MapPin, Clock } from "lucide-react";
import { Job, formatPay } from "@/types/job";
import { Link } from "react-router-dom";
import { jobUrl } from "@/data/careers";

interface JobCardProps {
  job: Job;
  onDetailsClick: (job: Job) => void;
  onApplyClick: (job: Job) => void;
  delay?: number;
}

// `delay` stays in the props for callers, but cards no longer appear one by one.
export function JobCard({ job, onDetailsClick, onApplyClick }: JobCardProps) {
  return (
    <motion.div>
      {/* Design audit: no scroll fade; 12px corners instead of 20px. */}
      <Card
        className="h-full flex flex-col overflow-hidden rounded-2xl border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)] shadow-none bg-[#FFFFFF] dark:bg-[#1B1F25] transition-colors hover:border-primary/50 cursor-pointer"
        onClick={() => onDetailsClick(job)}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2 mb-2">
            <Badge
              variant="outline"
              className="text-xs px-2.5 py-0.5 rounded-full bg-accent text-accent-foreground border-transparent"
            >
              {job.employmentType}
            </Badge>
            {job.featured && (
              <Badge
                className="text-xs px-2.5 py-0.5 rounded-full bg-primary text-primary-foreground border-transparent"
                variant="outline"
              >
                Featured
              </Badge>
            )}
          </div>
          <CardTitle className="text-lg leading-tight line-clamp-2 text-foreground transition-colors">
            {/* A real link so the job page is crawlable; the whole card is clickable too. */}
            {job.slug
              ? <Link to={jobUrl(job.slug)} onClick={e => e.stopPropagation()}>{job.title}</Link>
              : job.title}
          </CardTitle>
        </CardHeader>

        <CardContent className="flex flex-col flex-1 space-y-4">
          {/* Metadata */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 flex-shrink-0 text-primary" />
              <span>{job.location}</span>
            </div>
            {job.salaryRange && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4 flex-shrink-0 text-primary" />
                <span>
                  {formatPay(job.salaryRange)}
                </span>
              </div>
            )}
          </div>

          {/* Description */}
          <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed flex-1">{job.description}</p>

          {/* CTA Buttons */}
          <div className="flex gap-2 pt-2 mt-auto">
            <motion.div className="flex-1">
              <Button
                size="sm"
                className="w-full rounded-full font-semibold bg-primary text-primary-foreground hover:bg-[#173F75]"
                onClick={(e) => {
                  e.stopPropagation();
                  onApplyClick(job);
                }}
              >
                Apply Now
              </Button>
            </motion.div>
            <motion.div>
              <Button
                size="sm"
                className="rounded-full font-medium bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)] text-primary transition-colors hover:bg-[#E2EAF6]"
                onClick={(e) => {
                  e.stopPropagation();
                  onDetailsClick(job);
                }}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </motion.div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
