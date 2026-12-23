import { ArrowUpRight, Bookmark, MapPin } from "lucide-react";
import { formatAge, formatSalary } from "../../lib/format";
import type { Job } from "../../types";

interface JobCardProps {
  job: Job;
  isSaved: boolean;
  isPreview: boolean;
  onOpen: (job: Job) => void;
  onSave: (jobId: string) => void;
}

export function JobCard({ job, isSaved, isPreview, onOpen, onSave }: JobCardProps) {
  return (
    <article className="job-card">
      <div className="company-avatar" aria-hidden="true">
        {job.companyLogo}
      </div>
      <div className="job-card-content">
        <div className="job-card-heading">
          <div>
            <p className="company-name">{job.companyName}</p>
            <button
              className="job-title-button"
              onClick={() => onOpen(job)}
              type="button"
            >
              {job.title}
            </button>
          </div>
          <button
            aria-label={
              isSaved
                ? `Remove ${job.title} from saved jobs`
                : `Save ${job.title}`
            }
            aria-pressed={isSaved}
            className={isSaved ? "icon-button saved" : "icon-button"}
            onClick={() => onSave(job.id)}
            title={isSaved ? "Remove from saved jobs" : "Save job"}
            type="button"
          >
            <Bookmark fill={isSaved ? "currentColor" : "none"} size={18} />
          </button>
        </div>

        <div className="job-meta">
          <span>
            <MapPin size={14} />
            {job.location}
          </span>
          <span className="salary">
            {formatSalary(job.salaryMin, job.salaryMax)}
          </span>
          <span>{formatAge(job.postedAt)}</span>
        </div>

        <p className="job-snippet">{job.descriptionSnippet}</p>
        <div className="job-card-footer">
          <div className="tech-tags">
            {job.techStack.slice(0, 4).map((skill) => (
              <span className="tech-tag" key={skill}>
                {skill}
              </span>
            ))}
            {job.techStack.length > 4 && (
              <span className="tech-tag more-tag">
                +{job.techStack.length - 4}
              </span>
            )}
          </div>
          <div className="card-actions">
            {isSaved && <span className="status-chip">Saved</span>}
            {isPreview && <span className="preview-label">Sample listing</span>}
            <button
              className="text-link"
              onClick={() => onOpen(job)}
              type="button"
            >
              Details <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
