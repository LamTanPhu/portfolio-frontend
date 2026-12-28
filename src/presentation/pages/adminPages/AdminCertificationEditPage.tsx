'use client'
import type { CertificationDTO } from '@/src/application/dtos/certification/CertificationDTO'
import { GetCertificationsQuery } from '@/src/application/use-cases/queries/certification/GetCertificationsQuery'
import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { AdminNotFound } from '../../atoms/AdminNotFound'
import { LoadingLine } from '../../atoms/LoadingLine'
import { AdminCertificationFormPage } from './AdminCertificationFormPage'

interface Props {
    id: number
}

export function AdminCertificationEditPage({ id }: Props) {
    const { accessToken } = useAuth()
    const [cert, setCert]   = useState<CertificationDTO | null | undefined>(undefined)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!accessToken) return
        let cancelled = false
        GetCertificationsQuery.createForAdmin(accessToken).execute()
            .then((certs) => {
                if (cancelled) return
                setCert(certs.find((c) => c.id === id) ?? null)
            })
            .catch(() => {
                if (cancelled) return
                setError('Failed to load certification.')
            })
        return () => { cancelled = true }
    }, [id, accessToken])

    if (error) {
        return <p className="font-mono text-xs text-red-500 p-8">{error}</p>
    }

    if (cert === undefined) {
        return <LoadingLine />
    }

    if (cert === null) {
        return (
            <AdminNotFound
                message="No certification with that id."
                backHref="/admin/certifications"
                backLabel="back to certifications"
            />
        )
    }

    return <AdminCertificationFormPage mode="edit" certification={cert} />
}
