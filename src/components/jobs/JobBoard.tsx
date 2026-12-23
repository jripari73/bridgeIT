import { useState } from "react";
import { JobFilters, type FilterState } from "@/components/jobs/JobFilters";
import { JobCard } from "@/components/jobs/JobCard";
import { useJobs } from "@/hooks/useJobs";
import type { Job } from "@/types";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Check,
  CircleHelp,
  ClipboardCheck,
  RotateCw,
  SlidersHorizontal,
} from "lucide-react";

interface JobBoardProps {
  savedIds: ReadonlySet<string>;
  onSave: (jobId: string) => void;
  onOpen: (job: Job) => void;
}

export function JobBoard({ savedIds, onSave, onOpen }: JobBoardProps) {
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    selectedTech: [],
    remoteOnly: false,
    salaryOnly: false,
  });

  const { data: jobs, isLoading, isError, error, refetch } = useJobs(filters);

  return (
    <main>
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="eyebrow-dot" />A BETTER WAY TO FIND TECH WORK
          </span>
          <h1>
            Make your next move.
            <br />
            <span>With confidence.</span>
          </h1>
          <p>
            Find engineering and IT roles by the things that matter — skills,
            work style, and compensation — then keep your search organized.
          </p>
          <div className="hero-proof">
            {[
              "Explore sample roles",
              "Filter by skills",
              "Save your shortlist",
            ].map((point) => (
              <span key={point}>
                <Check size={14} />
                {point}
              </span>
            ))}
          </div>
          <div className="hero-actions">
            <a className="button button-primary" href="#jobs">
              Explore roles <ArrowRight size={16} />
            </a>
            <a className="hero-secondary-link" href="#how-it-works">
              How it works
            </a>
          </div>
        </div>
        <div className="hero-aside" aria-label="Job board summary">
          <div className="aside-icon">
            <BriefcaseBusiness size={20} />
          </div>
          <span className="aside-caption">THE SHORTLIST</span>
          <strong>
            {isLoading || isError
              ? "—"
              : (jobs?.length ?? 0).toString().padStart(2, "0")}
          </strong>
          <span className="aside-description">matching roles to explore</span>
          <div className="aside-divider" />
          <span className="aside-live">
            <span className="pulse-dot" />
            Sample listings
          </span>
        </div>
        <div className="hero-decoration" aria-hidden="true" />
      </section>

      <div className="preview-notice">
        <CircleHelp size={16} />
        <span>
          <strong>Preview mode.</strong> These illustrative listings are not
          real job openings.
        </span>
      </div>

      <section className="board-section" id="jobs">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE JOB BOARD</span>
            <h2>Find your next role</h2>
          </div>
          {!isLoading && !isError && (
            <span className="result-count">
              {jobs?.length ?? 0} {(jobs?.length ?? 0) === 1 ? "role" : "roles"}
            </span>
          )}
        </div>
        <JobFilters filters={filters} onChange={setFilters} />

        {isLoading && (
          <div className="loading-state">Loading opportunities…</div>
        )}
        {isError && (
          <div className="error-state" role="alert">
            <div>
              <strong>We couldn’t load the job board.</strong>
              <p>
                {error instanceof Error ? error.message : "Please try again."}
              </p>
            </div>
            <button
              className="button button-outline"
              onClick={() => void refetch()}
              type="button"
            >
              <RotateCw size={15} /> Try again
            </button>
          </div>
        )}
        {!isLoading && !isError && jobs?.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">
              <BriefcaseBusiness size={22} />
            </div>
            <h3>No roles match those filters</h3>
            <p>
              Try removing a tech stack tag or turning off the salary/remote
              filter.
            </p>
          </div>
        )}
        <div className="job-list">
          {jobs?.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              isSaved={savedIds.has(job.id)}
              onOpen={onOpen}
              onSave={onSave}
            />
          ))}
        </div>
        <div className="source-note">
          <CircleHelp size={14} />
          Preview listings are illustrative examples, not real job openings.
        </div>
      </section>

      <section
        aria-labelledby="why-title"
        className="why-section"
        id="how-it-works"
      >
        <div className="why-heading">
          <span className="eyebrow">THE BRIDGEIT DIFFERENCE</span>
          <h2 id="why-title">A clearer path from search to next step.</h2>
          <p>
            Less time sorting through listings. More time deciding what’s right
            for you.
          </p>
        </div>
        <div className="value-grid">
          <article className="value-card">
            <span className="value-icon">
              <Building2 size={19} />
            </span>
            <h3>Start with the source</h3>
            <p>Explore example roles in this preview of the job board.</p>
          </article>
          <article className="value-card">
            <span className="value-icon">
              <SlidersHorizontal size={19} />
            </span>
            <h3>Compare what matters</h3>
            <p>
              Filter by skills and work style, and spot salary details before
              you open a listing.
            </p>
          </article>
          <article className="value-card">
            <span className="value-icon">
              <ClipboardCheck size={19} />
            </span>
            <h3>Keep your momentum</h3>
            <p>Keep track of opportunities while you explore the job board.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
