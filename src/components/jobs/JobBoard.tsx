import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { JobFilters, type FilterState } from "@/components/jobs/JobFilters";
import { JobCard } from "@/components/jobs/JobCard";
import { useJobs } from "@/hooks/useJobs";
import { paginateJobs } from "@/lib/jobs";
import type { Job } from "@/types";
import {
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
  isPreview: boolean;
}

export function JobBoard({
  savedIds,
  onSave,
  onOpen,
  isPreview,
}: JobBoardProps) {
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    selectedTech: [],
    remoteOnly: false,
    salaryOnly: false,
  });

  const { data: jobs, isLoading, isError, error, refetch } = useJobs(filters);
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = searchParams.get("page");
  const currentPage = paginateJobs(jobs ?? [], pageParam);

  useEffect(() => {
    if (!jobs || isError || pageParam === null) return;
    const canonicalPage =
      currentPage.page === 1 ? null : String(currentPage.page);
    if (pageParam === canonicalPage) return;
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (canonicalPage) next.set("page", canonicalPage);
        else next.delete("page");
        return next;
      },
      { replace: true },
    );
  }, [jobs, isError, pageParam, currentPage.page, setSearchParams]);

  const updateFilters = (nextFilters: FilterState) => {
    setFilters(nextFilters);
    if (pageParam !== null) {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          next.delete("page");
          return next;
        },
        { replace: true },
      );
    }
  };

  const goToPage = (page: number) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (page === 1) next.delete("page");
      else next.set("page", String(page));
      return next;
    });
  };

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
              isPreview ? "Explore sample roles" : "Explore listings",
              "Filter by skills",
              "Save your shortlist",
            ].map((point) => (
              <span key={point}>
                <Check size={14} />
                {point}
              </span>
            ))}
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
            {isPreview ? "Sample listings" : "Connected job data"}
          </span>
        </div>
        <div className="hero-decoration" aria-hidden="true" />
      </section>
      <div aria-hidden="true" className="hero-divider" />

      {isPreview && (
        <div className="preview-notice">
          <CircleHelp size={16} />
          <span>
            <strong>Preview mode.</strong> These illustrative listings are not
            real job openings.
          </span>
        </div>
      )}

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
        <JobFilters filters={filters} onChange={updateFilters} />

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
            <h3>
              {filters.search ||
              filters.selectedTech.length ||
              filters.remoteOnly ||
              filters.salaryOnly
                ? "No roles match those filters"
                : "No roles available"}
            </h3>
            <p>
              {filters.search ||
              filters.selectedTech.length ||
              filters.remoteOnly ||
              filters.salaryOnly
                ? "Try changing or clearing your filters."
                : "There are no active listings to show right now."}
            </p>
          </div>
        )}
        <div className="job-list">
          {!isError &&
            currentPage.jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                isSaved={savedIds.has(job.id)}
                isPreview={isPreview}
                onOpen={onOpen}
                onSave={onSave}
              />
            ))}
        </div>
        {!isLoading && !isError && currentPage.pageCount > 1 && (
          <nav aria-label="Job results pages" className="job-pagination">
            <p aria-live="polite">
              Showing {currentPage.start}–{currentPage.end} of {jobs?.length}{" "}
              roles
            </p>
            <div className="job-pagination-controls">
              <button
                className="button button-outline button-small"
                disabled={currentPage.page === 1}
                onClick={() => goToPage(currentPage.page - 1)}
                type="button"
              >
                Previous
              </button>
              <span>
                Page {currentPage.page} of {currentPage.pageCount}
              </span>
              <button
                className="button button-outline button-small"
                disabled={currentPage.page === currentPage.pageCount}
                onClick={() => goToPage(currentPage.page + 1)}
                type="button"
              >
                Next
              </button>
            </div>
          </nav>
        )}
        <div className="source-note">
          <CircleHelp size={14} />
          {isPreview
            ? "Preview listings are illustrative examples, not real job openings."
            : "Listings come from the connected database. Check the employer site for current availability."}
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
            <p>
              {isPreview
                ? "Explore example roles in this preview of the job board."
                : "Explore roles from the connected job database."}
            </p>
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
