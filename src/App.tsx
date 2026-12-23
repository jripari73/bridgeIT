import { useEffect, useMemo, useState } from 'react'
import { Link, Route, Routes, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Check,
  CircleHelp,
  ClipboardCheck,
  RotateCw,
  SlidersHorizontal,
} from 'lucide-react'
import { JobCard } from './components/JobCard'
import { JobDetailSheet } from './components/JobDetailSheet'
import { JobFilters, type JobFilterValues, type WorkMode } from './components/JobFilters'
import { HeaderBar, Navbar, type OAuthProvider } from './components/Navbar'
import { useApplications } from './hooks/useApplications'
import { useJobs } from './hooks/useJobs'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import type { ApplicationStatus, Job } from './types'
import bridgeItLogo from '../images/bridgeitlogo-light.png'

const featuredTech = ['React', 'TypeScript', 'Python', 'AWS', 'Kubernetes']
const emptyJobs: Job[] = []
const applicationStatuses: ApplicationStatus[] = [
  'saved',
  'applied',
  'interviewing',
  'rejected',
  'ghosted',
]

function filtersFromParams(params: URLSearchParams): JobFilterValues {
  const mode = params.get('work')
  const validModes: WorkMode[] = ['any', 'remote', 'hybrid', 'onsite']
  return {
    search: params.get('q') ?? '',
    mode: validModes.includes(mode as WorkMode) ? (mode as WorkMode) : 'any',
    salaryOnly: params.get('salary') === 'true',
    tech: params.get('tech')?.split(',').filter(Boolean) ?? [],
  }
}

function JobBoard({ userId }: { userId: string | null }) {
  const jobsQuery = useJobs()
  const { getStatus, setStatus, syncError } = useApplications(userId)
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const filters = filtersFromParams(searchParams)
  const jobs = jobsQuery.data ?? emptyJobs

  const updateFilters = (next: JobFilterValues) => {
    const params = new URLSearchParams()
    if (next.search) params.set('q', next.search)
    if (next.mode !== 'any') params.set('work', next.mode)
    if (next.salaryOnly) params.set('salary', 'true')
    if (next.tech.length) params.set('tech', next.tech.join(','))
    setSearchParams(params, { replace: true })
  }

  const filteredJobs = useMemo(() => {
    const query = filters.search.trim().toLocaleLowerCase()
    return jobs.filter((job) => {
      const searchable = [
        job.title,
        job.companyName,
        job.location,
        job.department,
        ...job.techStack,
      ].join(' ').toLocaleLowerCase()
      const matchesSearch = !query || searchable.includes(query)
      const location = job.location.toLocaleLowerCase()
      const matchesMode =
        filters.mode === 'any' ||
        (filters.mode === 'remote' && job.isRemote) ||
        (filters.mode === 'hybrid' && location.includes('hybrid')) ||
        (filters.mode === 'onsite' && !job.isRemote && !location.includes('hybrid'))
      const matchesSalary = !filters.salaryOnly || job.salaryMin !== null || job.salaryMax !== null
      const matchesTech =
        !filters.tech.length || filters.tech.some((skill) => job.techStack.includes(skill))
      return matchesSearch && matchesMode && matchesSalary && matchesTech
    })
  }, [jobs, filters])

  const toggleSaved = (jobId: string) => {
    setStatus(jobId, getStatus(jobId) ? null : 'saved')
  }
  const proofPoints = isSupabaseConfigured
    ? ['Employer ATS feeds', 'Freshness timestamps', 'Direct application links']
    : ['Search with shareable filters', 'Save your shortlist', 'Connect live job feeds']

  return (
    <main>
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" />A BETTER WAY TO FIND TECH WORK</span>
          <h1>Make your next move.<br /><span>With confidence.</span></h1>
          <p>Find engineering and IT roles by the things that matter — skills, work style, and compensation — then keep your search organized.</p>
          <div className="hero-proof">
            {proofPoints.map((point) => (
              <span key={point}><Check size={14} />{point}</span>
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
          <div className="aside-icon"><BriefcaseBusiness size={20} /></div>
          <span className="aside-caption">THE SHORTLIST</span>
          <strong>{jobsQuery.isLoading ? '—' : jobs.length.toString().padStart(2, '0')}</strong>
          <span className="aside-description">
            {isSupabaseConfigured ? 'open roles to explore' : 'sample roles to explore'}
          </span>
          <div className="aside-divider" />
          <span className="aside-live"><span className="pulse-dot" />{isSupabaseConfigured ? 'Live-source ready' : 'Sample listings'}</span>
        </div>
        <div className="hero-decoration" aria-hidden="true" />
      </section>

      {!isSupabaseConfigured && (
        <div className="preview-notice">
          <CircleHelp size={16} />
          <span><strong>Preview mode.</strong> These illustrative listings are not live job openings. Connect Supabase to load verified employer data.</span>
          <a href="#setup">Setup <ArrowRight size={14} /></a>
        </div>
      )}
      {syncError && <div className="auth-error" role="alert">Application sync failed: {syncError}</div>}

      <section className="board-section" id="jobs">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE JOB BOARD</span>
            <h2>Find your next role</h2>
          </div>
          <span className="result-count">
            {filteredJobs.length} {filteredJobs.length === 1 ? 'role' : 'roles'}
          </span>
        </div>

        <JobFilters
          availableTech={featuredTech}
          onChange={updateFilters}
          values={filters}
        />

        {jobsQuery.isLoading && <div className="loading-state">Loading opportunities…</div>}
        {jobsQuery.isError && (
          <div className="error-state" role="alert">
            <div>
              <strong>We couldn’t load the job board.</strong>
              <p>{jobsQuery.error instanceof Error ? jobsQuery.error.message : 'Please try again.'}</p>
            </div>
            <button className="button button-outline" onClick={() => void jobsQuery.refetch()} type="button">
              <RotateCw size={15} /> Try again
            </button>
          </div>
        )}
        {!jobsQuery.isLoading && !jobsQuery.isError && filteredJobs.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon"><BriefcaseBusiness size={22} /></div>
            <h3>No roles match those filters</h3>
            <p>Try another title or clear a filter to see more opportunities.</p>
            <button className="text-link" onClick={() => updateFilters({ search: '', mode: 'any', salaryOnly: false, tech: [] })} type="button">
              Clear all filters
            </button>
          </div>
        )}
        <div className="job-list">
          {filteredJobs.map((job) => (
            <JobCard
              job={job}
              isPreview={!isSupabaseConfigured}
              key={job.id}
              onOpen={setSelectedJob}
              onSave={toggleSaved}
              status={getStatus(job.id)}
            />
          ))}
        </div>
        <div className="source-note">
          <CircleHelp size={14} />
          {isSupabaseConfigured
            ? 'Listings are sourced from employer ATS feeds. Always confirm role details on the company site.'
            : 'Preview records are illustrative examples only. No application links lead to real job listings.'}
        </div>
      </section>

      <section aria-labelledby="why-title" className="why-section" id="how-it-works">
        <div className="why-heading">
          <span className="eyebrow">THE BRIDGEIT DIFFERENCE</span>
          <h2 id="why-title">A clearer path from search to next step.</h2>
          <p>Less time sorting through listings. More time deciding what’s right for you.</p>
        </div>
        <div className="value-grid">
          <article className="value-card">
            <span className="value-icon"><Building2 size={19} /></span>
            <h3>Start with the source</h3>
            <p>Live roles connect to employer job feeds and take you directly to the original application.</p>
          </article>
          <article className="value-card">
            <span className="value-icon"><SlidersHorizontal size={19} /></span>
            <h3>Compare what matters</h3>
            <p>Filter by skills and work style, and spot salary details before you open a listing.</p>
          </article>
          <article className="value-card">
            <span className="value-icon"><ClipboardCheck size={19} /></span>
            <h3>Keep your momentum</h3>
            <p>Save opportunities, track application status, and keep your next step close at hand.</p>
          </article>
        </div>
      </section>

      <JobDetailSheet
        isPreview={!isSupabaseConfigured}
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
      />
    </main>
  )
}

function Tracker({ userId }: { userId: string | null }) {
  const jobsQuery = useJobs()
  const jobs = jobsQuery.data ?? []
  const { applications, setStatus, syncError } = useApplications(userId)
  const tracked = applications
    .map((application) => ({
      application,
      job: jobs.find((job) => job.id === application.jobId),
    }))
    .filter((item): item is { application: typeof applications[number]; job: Job } => Boolean(item.job))

  return (
    <main className="tracker-page">
      <section className="tracker-heading">
        <span className="eyebrow">YOUR SEARCH, ORGANIZED</span>
        <h1>Application tracker</h1>
        <p>Keep every opportunity and follow-up in one calm place.</p>
        <div className="tracker-count">{tracked.length} {tracked.length === 1 ? 'role' : 'roles'} tracked</div>
      </section>

      {syncError && <div className="auth-error" role="alert">Application sync failed: {syncError}</div>}
      {jobsQuery.isError && <div className="error-state" role="alert">Couldn’t load your tracked jobs. Please try again.</div>}
      {tracked.length === 0 ? (
        <section className="tracker-empty">
          <div className="empty-icon"><BriefcaseBusiness size={22} /></div>
          <h2>Your tracker starts here</h2>
          <p>Save a role from the job board to keep it close, then update its status as you go.</p>
          <Link className="button button-primary" to="/">Explore jobs <ArrowRight size={16} /></Link>
        </section>
      ) : (
        <section aria-label="Tracked applications" className="tracker-list">
          {tracked.map(({ application, job }) => (
            <article className="tracker-card" key={job.id}>
              <div className="company-avatar">{job.companyLogo}</div>
              <div className="tracker-job">
                <span className="company-name">{job.companyName}</span>
                <h2>{job.title}</h2>
                <span className="tracker-location">{job.location}</span>
              </div>
              <label className="status-select-wrap">
                <span className="visually-hidden">Application status for {job.title}</span>
                <select
                  aria-label={`Application status for ${job.title}`}
                  className={`status-select status-${application.status}`}
                  onChange={(event) => setStatus(job.id, event.target.value as ApplicationStatus)}
                  value={application.status}
                >
                  {applicationStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              <button
                aria-label={`Remove ${job.title} from tracker`}
                className="icon-button remove-button"
                onClick={() => setStatus(job.id, null)}
                type="button"
              >
                <span aria-hidden="true">×</span>
              </button>
            </article>
          ))}
        </section>
      )}
      <div className="tracker-footnote">
        {userId
          ? 'Your application statuses are synced to your Supabase account.'
          : isSupabaseConfigured
            ? 'Your tracker is saved in this browser only. Sign in with Supabase to sync across devices.'
            : 'Your tracker is saved in this browser only. Connect Supabase and enable sign-in to sync across devices.'}
      </div>
    </main>
  )
}

function App() {
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    if (!supabase) return

    let active = true
    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        setAuthError(error.message)
        return
      }
      if (active) {
        setUserEmail(data.session?.user.email ?? null)
        setUserId(data.session?.user.id ?? null)
      }
    })
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setUserEmail(session?.user.email ?? null)
        setUserId(session?.user.id ?? null)
      }
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  const signIn = async (provider: OAuthProvider) => {
    if (!supabase) return
    setAuthError('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin },
    })
    if (error) setAuthError(error.message)
  }

  const signOut = async () => {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) setAuthError(error.message)
  }

  return (
    <div className="app-shell">
      <Navbar
        isPreview={!isSupabaseConfigured}
      />
      <div className="app-main">
        <HeaderBar
          isPreview={!isSupabaseConfigured}
          onSignIn={(provider) => void signIn(provider)}
          onSignOut={() => void signOut()}
          userEmail={userEmail}
        />
        {authError && <div className="auth-error" role="alert">{authError}</div>}
        <Routes>
          <Route element={<JobBoard userId={userId} />} path="/" />
          <Route element={<Tracker userId={userId} />} path="/tracker" />
          <Route element={<JobBoard userId={userId} />} path="*" />
        </Routes>
        <footer className="site-footer" id="setup">
          <div className="site-footer-inner">
            <div className="site-footer-brand">
              <img alt="bridgeIT" className="footer-brand-image" src={bridgeItLogo} />
              <span>Less noise. Better work.</span>
            </div>
            <a href="https://supabase.com/docs" rel="noreferrer" target="_blank">
              Connect your job data <ArrowRight size={15} />
            </a>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default App
