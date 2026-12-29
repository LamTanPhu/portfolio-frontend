import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { API_URL } from '@/lib/constants'
import { server } from '@/src/test/msw/server'
import { patch } from '../../../infrastructure/api/httpClient'
import { saveErrorMessage } from './saveErrorMessage'

const failWith = async (status: number, message: string | string[]) => {
    server.use(http.patch(`${API_URL}/thing`, () => HttpResponse.json({ message }, { status })))
    return saveErrorMessage(await patch('/thing', {}).catch((err: unknown) => err))
}

describe('saveErrorMessage', () => {
    it('shows what the backend says is wrong with the input', async () => {
        await expect(failWith(400, ['bad url', 'bad date'])).resolves.toBe('bad url, bad date')
    })

    it('does not leak server error details', async () => {
        await expect(failWith(500, 'stack details')).resolves.toBe('Failed to save — check the backend is reachable.')
    })
})
