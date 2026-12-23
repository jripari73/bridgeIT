import { ArrowUpRight, Bookmark, MapPin, Radio } from 'lucide-react'
import { formatAge, formatSalary, formatSyncedAt } from '../lib/format'
import type { ApplicationStatus, Job } from '../types'

interface JobCardProps {
  job: Job
  status: ApplicationStatus | null
  isPreview: boolean
  onOpen: (job: Job) => void
  onSave: (jobId: string) => void
}

const statusLabel: Record<ApplicationStatus, string> = {
  saved: 'Saved',
  applied: 'Applied',
  interviewing: 'Interviewing',
  rejected: 'Rejected',
  ghosted: 'Ghosted',
}

export function JobCard({ job, status, isPreview, onOpen, onSave }: JobCardProps) {
  return (
    <article className="job-card">
      <div className="company-avatar" aria-hidden="true">{job.companyLogo}</div>
      <div className="job-card-content">
        <div className="job-card-heading">
          <div>
            <p className="company-name">{job.companyName}</p>
            <button className="job-title-button" onClick={() => onOpen(job)} type="button">
              {job.title}
            </button>
          </div>
          <button
            aria-label={status ? `Remove ${job.title} from tracker` : `Save ${job.title}`}
            className={status ? 'icon-button saved' : 'icon-button'}
            onClick={() => onSave(job.id)}
            title={status ? 'Remove from tracker' : 'Save job'}
            type="button"
          >
            <Bookmark fill={status ? 'currentColor' : 'none'} size={18} />
          </button>
        </div>

        <div className="job-meta">
          <span><MapPin size={14} />{job.location}</span>
          <span className="salary">{formatSalary(job.salaryMin, job.salaryMax)}</span>
          <span>{formatAge(job.postedAt)}</span>
        </div>

        <p className="job-snippet">{job.descriptionSnippet}</p>
        <div className="job-card-footer">
          <div className="tech-tags">
            {job.techStack.slice(0, 4).map((skill) => (
              <span className="tech-tag" key={skill}>{skill}</span>
            ))}
            {job.techStack.length > 4 && <span className="tech-tag more-tag">+{job.techStack.length - 4}</span>}
          </div>
          <div className="card-actions">
            {status && <span className="status-chip">{statusLabel[status]}</span>}
            <span className={isPreview ? 'preview-label' : 'verified-label'}>
              {isPreview
                ? 'Sample listing'
                : <><Radio size={13} />Verified via {job.atsProvider} · {formatSyncedAt(job.lastVerifiedAt)}</>}
            </span>
            <button className="text-link" onClick={() => onOpen(job)} type="button">
              Details <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
