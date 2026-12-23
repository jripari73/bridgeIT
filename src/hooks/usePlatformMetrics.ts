import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export interface PlatformMetrics {
  active_jobs: number;
  purged_jobs: number;
  verified_companies: number;
  response_rate: number;
  total_tracked: number;
}

export function usePlatformMetrics() {
  return useQuery({
    queryKey: ["platform_metrics"],
    queryFn: async (): Promise<PlatformMetrics> => {
      if (!supabase) throw new Error("Supabase is not configured");

      const { data, error } = await supabase.rpc("get_platform_metrics");
      if (error) throw new Error(error.message);
      return data as PlatformMetrics;
    },
    staleTime: 1000 * 60 * 2, // Refresh every 2 minutes
  });
}
