import { useQuery } from "@tanstack/react-query";
import { demoJobs } from "@/lib/demoJobs";
import { fetchJobs, filterJobs } from "@/lib/jobs";
import { isPreview, supabase } from "@/lib/supabase";
import { type FilterState } from "@/components/jobs/JobFilters";

export function useJobs(filters?: FilterState) {
  return useQuery({
    queryKey: ["jobs"],
    queryFn: () => {
      if (supabase) return fetchJobs(supabase);
      if (isPreview) return Promise.resolve(demoJobs);
      throw new Error("Set both the Supabase URL and publishable key to load jobs.");
    },
    select: (jobs) => filters ? filterJobs(jobs, filters) : jobs,
    staleTime: 1000 * 60 * 5,
  });
}
