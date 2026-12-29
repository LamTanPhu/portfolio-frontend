import { ApiError } from '../../../infrastructure/api/httpClient'

export function saveErrorMessage(err: unknown): string {
    if (err instanceof ApiError && (err.status === 400 || err.status === 409)) return err.message
    return 'Failed to save — check the backend is reachable.'
}
