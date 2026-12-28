'use client'
import type { SocialAccountDTO } from '@/src/application/dtos/socialAccount/SocialAccountDTO'
import { GetPublishedSocialAccountsQuery } from '@/src/application/use-cases/queries/social/GetPublishedSocialAccountsQuery'
import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { AdminNotFound } from '../../atoms/AdminNotFound'
import { LoadingLine } from '../../atoms/LoadingLine'
import { AdminSocialFormPage } from './AdminSocialFormPage'

interface Props {
    id: number
}

export function AdminSocialEditPage({ id }: Props) {
    const { accessToken } = useAuth()
    const [account, setAccount] = useState<SocialAccountDTO | null | undefined>(undefined)
    const [error, setError]     = useState<string | null>(null)

    useEffect(() => {
        if (!accessToken) return
        let cancelled = false
        GetPublishedSocialAccountsQuery.createForAdmin(accessToken).execute()
            .then((accounts) => {
                if (cancelled) return
                setAccount(accounts.find((a) => a.id === id) ?? null)
            })
            .catch(() => {
                if (cancelled) return
                setError('Failed to load social account.')
            })
        return () => { cancelled = true }
    }, [id, accessToken])

    if (error) {
        return <p className="font-mono text-xs text-red-500 p-8">{error}</p>
    }

    if (account === undefined) {
        return <LoadingLine />
    }

    if (account === null) {
        return (
            <AdminNotFound
                message="No social account with that id."
                backHref="/admin/social"
                backLabel="back to social accounts"
            />
        )
    }

    return <AdminSocialFormPage mode="edit" account={account} />
}
