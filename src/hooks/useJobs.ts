import { useQuery } from "@tanstack/react-query";
import { filterDemoJobs } from "@/lib/demoJobs";
import { type FilterState } from "@/components/jobs/JobFilters";

export function useJobs(filters: FilterState) {
  return useQuery({
    queryKey: ["jobs", filters],
    queryFn: () => filterDemoJobs(filters),
    staleTime: 1000 * 60 * 5,
    placeholderData: (previousData) => previousData,
  });
}
