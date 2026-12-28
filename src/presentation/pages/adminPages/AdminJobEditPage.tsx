'use client'
import type { JobDTO } from '@/src/application/dtos/job/JobDTO'
import { GetJobsQuery } from '@/src/application/use-cases/queries/job/GetJobsQuery'
import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { AdminNotFound } from '../../atoms/AdminNotFound'
import { LoadingLine } from '../../atoms/LoadingLine'
import { AdminJobFormPage } from './AdminJobFormPage'

interface Props {
    id: number
}

export function AdminJobEditPage({ id }: Props) {
    const { accessToken } = useAuth()
    const [job, setJob]     = useState<JobDTO | null | undefined>(undefined)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!accessToken) return
        let cancelled = false
        GetJobsQuery.createForAdmin(accessToken).execute()
            .then((jobs) => {
                if (cancelled) return
                setJob(jobs.find((j) => j.id === id) ?? null)
            })
            .catch(() => {
                if (cancelled) return
                setError('Failed to load job.')
            })
        return () => { cancelled = true }
    }, [id, accessToken])

    if (error) {
        return <p className="font-mono text-xs text-red-500 p-8">{error}</p>
    }

    if (job === undefined) {
        return <LoadingLine />
    }

    if (job === null) {
        return (
            <AdminNotFound
                message="No job with that id."
                backHref="/admin/jobs"
                backLabel="back to jobs"
            />
        )
    }

    return <AdminJobFormPage mode="edit" job={job} />
}
