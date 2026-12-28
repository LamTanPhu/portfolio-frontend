'use client'
import type { SkillDTO } from '@/src/application/dtos/skill/SkillDTO'
import { GetPublishedSkillsQuery } from '@/src/application/use-cases/queries/skill/GetPublishedSkillsQuery'
import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { AdminNotFound } from '../../atoms/AdminNotFound'
import { LoadingLine } from '../../atoms/LoadingLine'
import { AdminSkillFormPage } from './AdminSkillFormPage'

// =============================================================================
// AdminSkillEditPage — Page
// The backend has no GET /skills/:id — only the public list. So editing by
// id means: fetch the public list, find the matching row client-side. If
// it's not there (wrong id, or the skill was made private and is now
// =============================================================================
interface Props {
    id: number
}

export function AdminSkillEditPage({ id }: Props) {
    const { accessToken } = useAuth()
    const [skill, setSkill] = useState<SkillDTO | null | undefined>(undefined)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!accessToken) return
        let cancelled = false
        GetPublishedSkillsQuery.createForAdmin(accessToken).execute()
            .then((skills) => {
                if (cancelled) return
                setSkill(skills.find((s) => s.id === id) ?? null)
            })
            .catch(() => {
                if (cancelled) return
                setError('Failed to load skill.')
            })
        return () => { cancelled = true }
    }, [id, accessToken])

    if (error) {
        return <p className="font-mono text-xs text-red-500 p-8">{error}</p>
    }

    if (skill === undefined) {
        return <LoadingLine />
    }

    if (skill === null) {
        return (
            <AdminNotFound
                message="No skill with that id."
                backHref="/admin/skills"
                backLabel="back to skills"
            />
        )
    }

    return <AdminSkillFormPage mode="edit" skill={skill} />
}
