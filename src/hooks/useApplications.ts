import { useCallback, useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { Application, ApplicationStatus } from '../types'

const localStorageKey = (userId: string | null) =>
  `bridgeit-applications:${userId ?? 'guest'}`

function readApplications(userId: string | null): Application[] {
  try {
    const saved = localStorage.getItem(localStorageKey(userId))
    if (!saved) return []
    const parsed: unknown = JSON.parse(saved)
    return Array.isArray(parsed) ? (parsed as Application[]) : []
  } catch (error) {
    console.error('Could not read saved applications from local storage.', error)
    return []
  }
}

export function useApplications(userId: string | null) {
  const [applicationState, setApplicationState] = useState(() => ({
    userId,
    applications: readApplications(userId),
  }))
  const applications =
    applicationState.userId === userId
      ? applicationState.applications
      : readApplications(userId)
  const [syncError, setSyncError] = useState('')
  const setApplications = useCallback(
    (update: Application[] | ((current: Application[]) => Application[])) => {
      setApplicationState((current) => {
        const currentApplications =
          current.userId === userId ? current.applications : readApplications(userId)
        return {
          userId,
          applications:
            typeof update === 'function' ? update(currentApplications) : update,
        }
      })
    },
    [userId],
  )

  useEffect(() => {
    if (!userId || !supabase) return

    let active = true
    const client = supabase
    const load = async () => {
      setSyncError('')
      const { data, error } = await client
        .from('user_applications')
        .select('job_id, status, updated_at')
        .eq('user_id', userId)
      if (error) throw error
      const remoteApplications: Application[] = (data ?? []).map((application) => ({
        jobId: application.job_id,
        status: application.status as ApplicationStatus,
        updatedAt: application.updated_at,
      }))
      if (remoteApplications.length === 0) {
        const localApplications = readApplications(userId)
        if (localApplications.length) {
          const { error: saveError } = await client
            .from('user_applications')
            .upsert(
              localApplications.map((application) => ({
                user_id: userId,
                job_id: application.jobId,
                status: application.status,
                updated_at: application.updatedAt,
              })),
              { onConflict: 'user_id,job_id' },
            )
          if (saveError) throw saveError
          if (active) setApplications(localApplications)
          return
        }
      }
      if (active) setApplications(remoteApplications)
    }

    void load().catch((error: unknown) => {
      if (!active) return
      const message = error instanceof Error ? error.message : 'Could not load saved applications.'
      setSyncError(message)
      console.error('Could not load saved applications from Supabase.', error)
    })

    return () => {
      active = false
    }
  }, [setApplications, userId])

  const setStatus = useCallback(
    (jobId: string, status: ApplicationStatus | null) => {
      setSyncError('')
      const existing = applications.find((application) => application.jobId === jobId)
      let updatedAt: string | undefined
      let nextApplications: Application[]
      if (status) {
        const updated: Application = {
            jobId,
            status,
            updatedAt: new Date().toISOString(),
          }
        updatedAt = updated.updatedAt
        nextApplications = existing
          ? applications.map((application) =>
              application.jobId === jobId ? updated : application,
            )
          : [updated, ...applications]
      } else {
        nextApplications = applications.filter((application) => application.jobId !== jobId)
      }
      setApplications(nextApplications)
      try {
        localStorage.setItem(localStorageKey(userId), JSON.stringify(nextApplications))
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Could not save applications.'
        setSyncError(message)
        console.error('Could not save applications to local storage.', error)
      }

      if (!userId || !supabase || !isSupabaseConfigured) return
      const client = supabase
      const operation = status
        ? client
            .from('user_applications')
            .upsert(
              {
                user_id: userId,
                job_id: jobId,
                status,
                updated_at: updatedAt,
              },
              { onConflict: 'user_id,job_id' },
            )
        : client
            .from('user_applications')
            .delete()
            .eq('user_id', userId)
            .eq('job_id', jobId)
      void operation.then(({ error }) => {
        if (!error) return
        setSyncError(error.message)
        console.error('Could not sync application status to Supabase.', error)
      })
    },
    [applications, setApplications, userId],
  )

  const getStatus = useCallback(
    (jobId: string) =>
      applications.find((application) => application.jobId === jobId)?.status ??
      null,
    [applications],
  )

  return { applications, getStatus, setStatus, syncError }
}
