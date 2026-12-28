import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { API_URL } from '@/lib/constants'
import { server } from '@/src/test/msw/server'
import { get } from './httpClient'
import { setTokenRefresher } from './tokenRefresh'

afterEach(() => setTokenRefresher(null))

const onlyFreshToken = () =>
    server.use(http.get(`${API_URL}/secure`, ({ request }) =>
        request.headers.get('authorization') === 'Bearer fresh'
            ? HttpResponse.json({ ok: true })
            : new HttpResponse(null, { status: 401 })))

describe('401 handling', () => {
    it('refreshes once for parallel calls and retries with the new token', async () => {
        onlyFreshToken()
        const refresh = vi.fn(async () => 'fresh')
        setTokenRefresher(refresh)

        const call = () => get('/secure', 0, { accessToken: 'stale' })

        await expect(Promise.all([call(), call()])).resolves.toEqual([{ ok: true }, { ok: true }])
        expect(refresh).toHaveBeenCalledTimes(1)
    })

    it('surfaces the 401 when the session cannot be refreshed', async () => {
        onlyFreshToken()
        setTokenRefresher(async () => null)

        await expect(get('/secure', 0, { accessToken: 'stale' })).rejects.toMatchObject({ status: 401 })
    })
})
