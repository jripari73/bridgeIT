export type AtsProvider = 'greenhouse' | 'lever' | 'ashby'

export type ApplicationStatus =
  | 'saved'
  | 'applied'
  | 'interviewing'
  | 'rejected'
  | 'ghosted'

export interface Job {
  id: string
  companyId: string
  companyName: string
  companySlug: string
  companyLogo: string
  title: string
  department: string
  location: string
  isRemote: boolean
  salaryMin: number | null
  salaryMax: number | null
  currency: string
  techStack: string[]
  descriptionSnippet: string
  applyUrl: string
  postedAt: string | null
  lastVerifiedAt: string
  atsProvider: AtsProvider
}

export interface Application {
  jobId: string
  status: ApplicationStatus
  updatedAt: string
}
