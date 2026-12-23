import type { SupabaseClient } from "@supabase/supabase-js";
import type { FilterState } from "../components/jobs/JobFilters";
import type { AtsProvider, Job } from "../types";

interface JobRow {
  id: string;
  company_id: string;
  title: string;
  location: string | null;
  is_remote: boolean;
  salary_min: number | null;
  salary_max: number | null;
  currency: string;
  tech_stack: string[];
  description_snippet: string | null;
  apply_url: string;
  posted_at: string | null;
  last_verified_at: string;
  companies: {
    name: string;
    slug: string;
    ats_provider: AtsProvider;
  };
}

export async function fetchJobs(client: SupabaseClient): Promise<Job[]> {
  const rows: JobRow[] = [];
  let total: number;
  do {
    const { data, error, count } = await client
      .from("jobs")
      .select(
        "id, company_id, title, location, is_remote, salary_min, salary_max, currency, tech_stack, description_snippet, apply_url, posted_at, last_verified_at, companies!inner(name, slug, ats_provider)",
        { count: "exact" },
      )
      .eq("is_active", true)
      .order("posted_at", { ascending: false, nullsFirst: false })
      .order("id")
      .range(rows.length, rows.length + 499)
      .returns<JobRow[]>();
    if (error) throw new Error(`Could not load jobs: ${error.message}`);
    if (count === null || !data) throw new Error("Could not load jobs: incomplete response.");
    total = count;
    if (data.length === 0 && rows.length < total) {
      throw new Error("Could not load all jobs: incomplete response.");
    }
    rows.push(...data);
  } while (rows.length < total);

  return rows.map((row) => ({
    id: row.id,
    companyId: row.company_id,
    companyName: row.companies.name,
    companySlug: row.companies.slug,
    companyLogo: row.companies.name.charAt(0).toUpperCase(),
    title: row.title,
    department: "",
    location: row.location || "Location not listed",
    isRemote: row.is_remote,
    salaryMin: row.salary_min,
    salaryMax: row.salary_max,
    currency: row.currency,
    techStack: row.tech_stack,
    descriptionSnippet: row.description_snippet || "No description available.",
    applyUrl: row.apply_url,
    postedAt: row.posted_at,
    lastVerifiedAt: row.last_verified_at,
    atsProvider: row.companies.ats_provider,
  }));
}

export function filterJobs(jobs: Job[], filters: FilterState): Job[] {
  const search = filters.search.trim().toLowerCase();
  return jobs.filter(
    (job) =>
      (!filters.remoteOnly || job.isRemote) &&
      (!filters.salaryOnly || job.salaryMin !== null || job.salaryMax !== null) &&
      filters.selectedTech.every((tech) => job.techStack.includes(tech)) &&
      (!search || job.title.toLowerCase().includes(search)),
  );
}

const JOBS_PER_PAGE = 12;

export function paginateJobs(jobs: Job[], pageParam: string | null) {
  const requestedPage = pageParam && /^[1-9]\d*$/.test(pageParam)
    ? Number(pageParam)
    : 1;
  const pageCount = Math.max(1, Math.ceil(jobs.length / JOBS_PER_PAGE));
  const page = Number.isSafeInteger(requestedPage)
    ? Math.min(requestedPage, pageCount)
    : 1;
  const start = (page - 1) * JOBS_PER_PAGE;
  return {
    jobs: jobs.slice(start, start + JOBS_PER_PAGE),
    page,
    pageCount,
    start: jobs.length ? start + 1 : 0,
    end: Math.min(start + JOBS_PER_PAGE, jobs.length),
  };
}
