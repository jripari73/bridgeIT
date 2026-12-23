import {
  ArrowUpRight,
  BriefcaseBusiness,
  MapPin,
  Radio,
  X,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { formatAge, formatSalary, formatSyncedAt } from "../../lib/format";
import type { Job } from "../../types";

interface JobDetailSheetProps {
  job: Job | null;
  isPreview: boolean;
  onClose: () => void;
}

export function JobDetailSheet({
  job,
  isPreview,
  onClose,
}: JobDetailSheetProps) {
  const sheetRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!job) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "Tab") {
        const focusable = sheetRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [job, onClose]);

  if (!job) return null;

  return (
    <div className="sheet-backdrop" onClick={onClose} role="presentation">
      <section
        aria-labelledby="job-detail-title"
        aria-modal="true"
        className="detail-sheet"
        onClick={(event) => event.stopPropagation()}
        ref={sheetRef}
        role="dialog"
      >
        <div className="sheet-top">
          <span className="eyebrow">JOB DETAILS</span>
          <button
            aria-label="Close job details"
            className="icon-button"
            onClick={onClose}
            ref={closeRef}
            type="button"
          >
            <X size={19} />
          </button>
        </div>
        <div className="detail-company">
          <div className="company-avatar large">{job.companyLogo}</div>
          <div>
            <span className="company-name">{job.companyName}</span>
            <h2 id="job-detail-title">{job.title}</h2>
          </div>
        </div>
        <div className="detail-meta">
          <span>
            <MapPin size={15} />
            {job.location}
          </span>
          <span>
            <BriefcaseBusiness size={15} />
            {formatSalary(job.salaryMin, job.salaryMax)}
          </span>
          <span>
            <Radio size={15} />
            {isPreview
              ? "Illustrative preview · not ATS verified"
              : `${job.atsProvider} · verification recorded ${formatSyncedAt(job.lastVerifiedAt)}`}
          </span>
        </div>
        <div className="detail-divider" />
        <h3>About the role</h3>
        <p className="detail-description">{job.descriptionSnippet}</p>
        <div className="detail-tech">
          <h3>Tech stack</h3>
          <div className="tech-tags">
            {job.techStack.length ? (
              job.techStack.map((skill) => (
                <span className="tech-tag" key={skill}>
                  {skill}
                </span>
              ))
            ) : (
              <span className="muted-copy">No skills listed</span>
            )}
          </div>
        </div>
        <div className="detail-posted">
          {job.postedAt ? `Posted ${formatAge(job.postedAt)}` : "Posting date not listed"}
        </div>
        {isPreview ? (
          <button
            className="button button-outline apply-button"
            disabled
            type="button"
          >
            Preview only — no live application link
          </button>
        ) : (
          <>
            <a
              className="button button-primary apply-button"
              href={job.applyUrl}
              rel="noreferrer"
              target="_blank"
            >
              Visit employer site <ArrowUpRight size={17} />
            </a>
            <p className="external-note">
              Check the employer site for the listing and application details.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
