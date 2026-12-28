'use client'
import type { EducationDTO } from '@/src/application/dtos/education/EducationDTO'
import { GetEducationQuery } from '@/src/application/use-cases/queries/education/GetEducationQuery'
import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { AdminNotFound } from '../../atoms/AdminNotFound'
import { LoadingLine } from '../../atoms/LoadingLine'
import { AdminEducationFormPage } from './AdminEducationFormPage'

interface Props {
    id: number
}

export function AdminEducationEditPage({ id }: Props) {
    const { accessToken } = useAuth()
    const [record, setRecord] = useState<EducationDTO | null | undefined>(undefined)
    const [error, setError]   = useState<string | null>(null)

    useEffect(() => {
        if (!accessToken) return
        let cancelled = false
        GetEducationQuery.createForAdmin(accessToken).execute()
            .then((records) => {
                if (cancelled) return
                setRecord(records.find((r) => r.id === id) ?? null)
            })
            .catch(() => {
                if (cancelled) return
                setError('Failed to load education record.')
            })
        return () => { cancelled = true }
    }, [id, accessToken])

    if (error) {
        return <p className="font-mono text-xs text-red-500 p-8">{error}</p>
    }

    if (record === undefined) {
        return <LoadingLine />
    }

    if (record === null) {
        return (
            <AdminNotFound
                message="No education record with that id."
                backHref="/admin/education"
                backLabel="back to education"
            />
        )
    }

    return <AdminEducationFormPage mode="edit" education={record} />
}
