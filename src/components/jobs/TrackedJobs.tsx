import { ArrowRight, BriefcaseBusiness } from "lucide-react";
import { Link } from "react-router-dom";
import { JobCard } from "./JobCard";
import { demoJobs } from "../../lib/demoJobs";
import type { Job } from "../../types";

interface TrackedJobsProps {
  savedIds: ReadonlySet<string>;
  onSave: (jobId: string) => void;
  onOpen: (job: Job) => void;
}

export function TrackedJobs({ savedIds, onSave, onOpen }: TrackedJobsProps) {
  const jobs = demoJobs.filter((job) => savedIds.has(job.id));

  return (
    <main className="tracker-page">
      <section className="tracker-heading">
        <span className="eyebrow">YOUR SEARCH, ORGANIZED</span>
        <h1>Tracked jobs</h1>
        <p>Your saved sample positions, all in one place.</p>
        <div className="tracker-count">
          {jobs.length} {jobs.length === 1 ? "role" : "roles"} saved
        </div>
      </section>

      {jobs.length === 0 ? (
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
