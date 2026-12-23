import { ArrowRight, BriefcaseBusiness, RotateCw } from "lucide-react";
import { Link } from "react-router-dom";
import { JobCard } from "./JobCard";
import { useJobs } from "../../hooks/useJobs";
import type { Job } from "../../types";

interface TrackedJobsProps {
  savedIds: ReadonlySet<string>;
  onSave: (jobId: string) => void;
  onOpen: (job: Job) => void;
  isPreview: boolean;
}

export function TrackedJobs({ savedIds, onSave, onOpen, isPreview }: TrackedJobsProps) {
  const { data, isLoading, isError, error, refetch } = useJobs();
  const jobs = data?.filter((job) => savedIds.has(job.id)) ?? [];

  return (
    <main className="tracker-page">
      <section className="tracker-heading">
        <span className="eyebrow">YOUR SEARCH, ORGANIZED</span>
        <h1>Tracked jobs</h1>
        <p>{isPreview ? "Your saved sample positions, all in one place." : "Your saved positions, all in one place."}</p>
        {!isLoading && !isError && <div className="tracker-count">
          {jobs.length} {jobs.length === 1 ? "role" : "roles"} saved
        </div>}
      </section>

      {isLoading ? (
        <div className="loading-state">Loading saved jobs…</div>
      ) : isError ? (
        <div className="error-state" role="alert">
          <div>
            <strong>We couldn’t load saved jobs.</strong>
            <p>{error instanceof Error ? error.message : "Please try again."}</p>
          </div>
          <button className="button button-outline" onClick={() => void refetch()} type="button">
            <RotateCw size={15} /> Try again
          </button>
        </div>
      ) : jobs.length === 0 ? (
        <section className="tracker-empty">
          <div className="empty-icon">
            <BriefcaseBusiness size={22} />
          </div>
          <h2>No saved jobs yet</h2>
          <p>Save a role from the job board to see it here.</p>
          <Link className="button button-primary" to="/">
            Explore jobs <ArrowRight size={16} />
          </Link>
        </section>
      ) : (
        <section aria-label="Saved jobs" className="job-list">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              isSaved
              isPreview={isPreview}
              onOpen={onOpen}
              onSave={onSave}
            />
          ))}
        </section>
      )}
      <p className="tracker-footnote">
        Saved jobs are available until you reload the page.
      </p>
    </main>
  );
}
