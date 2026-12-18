import { describe, expect, it } from 'vitest'
import { blogSummaryDTO } from '@/src/test/fixtures'
import { foldText, searchPostsLocally } from './searchPostsLocally'

const posts = [
    blogSummaryDTO({ id: 1, title: 'React Hooks', tags: ['react'], excerpt: 'All about state.' }),
    blogSummaryDTO({ id: 2, title: 'Thiết kế hệ thống', tags: ['architecture'], excerpt: 'Đồng bộ dữ liệu giữa các dịch vụ.' }),
    blogSummaryDTO({ id: 3, title: 'NestJS Guards', tags: ['react', 'backend'], excerpt: 'Hooks into the request cycle.' }),
    blogSummaryDTO({ id: 4, title: 'No excerpt here', tags: [], excerpt: null }),
]
const ids = (q: string) => searchPostsLocally(posts, q).map((p) => p.id)

describe('foldText', () => {
    it('lowercases and strips Vietnamese diacritics, including đ', () => {
        expect(foldText('Thiết kế Đồng Bộ')).toBe('thiet ke dong bo')
    })
})

describe('searchPostsLocally', () => {
    it('matches title, tags and excerpt, case-insensitively', () => {
        expect(ids('REACT')).toEqual([1, 3])
        expect(ids('state')).toEqual([1])
        expect(ids('backend')).toEqual([3])
    })

    it('is accent-insensitive in both directions', () => {
        expect(ids('thiet ke')).toEqual([2])
        expect(ids('dong bo')).toEqual([2])
        expect(ids('Thiết kế')).toEqual([2])
    })

    it('requires every term to match (AND)', () => {
        expect(ids('react hooks')).toEqual([1, 3])
        expect(ids('react guards')).toEqual([3])
        expect(ids('react zzz')).toEqual([])
    })

    it('ranks title hits above tag hits above excerpt-only hits, keeping original order on ties', () => {
        // "hooks": post 1 (title), post 3 (excerpt only)
        expect(ids('hooks')).toEqual([1, 3])
        // "react": post 1 (title + tag) beats post 3 (tag only)
        expect(ids('react')).toEqual([1, 3])
    })

    it('supports -exclusion, ignores quotes and a bare "or"', () => {
        expect(ids('react -guards')).toEqual([1])
        expect(ids('"react" or hooks')).toEqual([1, 3])
    })

    it('returns nothing for an empty or operator-only query, and copes with null excerpts', () => {
        expect(ids('')).toEqual([])
        expect(ids('   ')).toEqual([])
        expect(ids('-react')).toEqual([])
        expect(ids('excerpt')).toEqual([4])
    })

    it('does not mutate the input', () => {
        const copy = [...posts]
        searchPostsLocally(posts, 'react')
        expect(posts).toEqual(copy)
    })
})
