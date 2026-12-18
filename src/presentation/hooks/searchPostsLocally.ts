import type { BlogSummaryDTO } from '@/src/application/dtos/blog/BlogSummaryDTO'

// =============================================================================
// searchPostsLocally
// Offline fallback for the blog search box. The real search is the backend's
// full-text endpoint (GET /blogs/search); when that is unreachable (backend
// switched off, asleep, 5xx) the page still has every post summary it was
// rendered with, so it can answer from those instead of showing an error.
//
// Matches title, excerpt and tags only — summaries carry no post content, so
// this is narrower than the backend search by design.
//
// Rules:
//   - case-insensitive and accent-insensitive ("thiet ke" finds "Thiết kế",
//     "dong" finds "Đồng") — which the backend's English config does not do;
//   - every term must match somewhere (AND);
//   - "-term" excludes posts containing it; quotes are ignored; a bare "or"
//     is ignored (the backend's websearch syntax is not reproduced here);
//   - ranked title hits first, then tag hits, then excerpt-only hits; ties
//     keep the original order (the page already sorts newest first).
// =============================================================================

export function foldText(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .toLowerCase()
}

export function searchPostsLocally(posts: BlogSummaryDTO[], query: string): BlogSummaryDTO[] {
    const tokens = foldText(query)
        .replace(/["“”]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length > 0 && t !== 'or')

    const include = tokens.filter((t) => !t.startsWith('-')).filter(Boolean)
    const exclude = tokens.filter((t) => t.startsWith('-') && t.length > 1).map((t) => t.slice(1))
    if (include.length === 0) return []

    const scored: Array<{ post: BlogSummaryDTO; score: number; order: number }> = []

    posts.forEach((post, order) => {
        const title   = foldText(post.title)
        const tags    = foldText(post.tags.join(' '))
        const excerpt = foldText(post.excerpt ?? '')
        const haystack = `${title} ${tags} ${excerpt}`

        if (exclude.some((t) => haystack.includes(t))) return
        if (!include.every((t) => haystack.includes(t))) return

        const score = include.reduce(
            (sum, t) => sum + (title.includes(t) ? 3 : 0) + (tags.includes(t) ? 2 : 0) + (excerpt.includes(t) ? 1 : 0),
            0,
        )
        scored.push({ post, score, order })
    })

    return scored.sort((a, b) => b.score - a.score || a.order - b.order).map((s) => s.post)
}
