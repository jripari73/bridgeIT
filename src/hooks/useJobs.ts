import { useQuery } from '@tanstack/react-query'
import { demoJobs } from '../lib/demoJobs'
import { supabase } from '../lib/supabase'
import type { AtsProvider, Job } from '../types'

interface SupabaseJob {
  id: string
  company_id: string
  title: string
  location: string | null
  is_remote: boolean | null
  salary_min: number | null
  salary_max: number | null
  currency: string | null
  tech_stack: string[] | null
  description_snippet: string | null
  apply_url: string
  posted_at: string | null
  last_verified_at: string | null
  companies: {
    name: string
    slug: string
    ats_provider: AtsProvider
  } | null
}

async function loadJobs(): Promise<Job[]> {
  if (!supabase) return demoJobs

  const { data, error } = await supabase
    .from('jobs')
    .select(
      'id, company_id, title, location, is_remote, salary_min, salary_max, currency, tech_stack, description_snippet, apply_url, posted_at, last_verified_at, companies(name, slug, ats_provider)',
    )
    .eq('is_active', true)
    .order('posted_at', { ascending: false, nullsFirst: false })

  if (error) throw error

  return ((data ?? []) as unknown as SupabaseJob[]).map((job) => ({
    id: job.id,
    companyId: job.company_id,
    companyName: job.companies?.name ?? 'Company',
    companySlug: job.companies?.slug ?? '',
    companyLogo: (job.companies?.name ?? 'C').slice(0, 1).toUpperCase(),
    title: job.title,
    department: '',
    location: job.location ?? 'Location not listed',
    isRemote: Boolean(job.is_remote),
    salaryMin: job.salary_min,
    salaryMax: job.salary_max,
    currency: job.currency ?? 'USD',
    techStack: job.tech_stack ?? [],
    descriptionSnippet: job.description_snippet ?? '',
    applyUrl: job.apply_url,
    postedAt: job.posted_at,
    lastVerifiedAt: job.last_verified_at ?? new Date().toISOString(),
    atsProvider: job.companies?.ats_provider ?? 'greenhouse',
  }))
}

export function useJobs() {
  return useQuery({
    queryKey: ['jobs'],
    queryFn: loadJobs,
    staleTime: 60_000,
  })
}
