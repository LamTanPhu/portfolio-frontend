type Refresher = () => Promise<string | null>

let refresher: Refresher | null = null
let inFlight: Promise<string | null> | null = null

export function setTokenRefresher(next: Refresher | null): void {
    refresher = next
    inFlight = null
}

// Single-flight: the backend rotates the refresh token, so parallel refreshes would revoke each other.
export function refreshAccessToken(): Promise<string | null> {
    if (!refresher) return Promise.resolve(null)
    inFlight ??= refresher().finally(() => { inFlight = null })
    return inFlight
}
