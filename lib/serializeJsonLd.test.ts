import { describe, expect, it } from 'vitest'
import { serializeJsonLd } from './serializeJsonLd'

describe('serializeJsonLd', () => {
    it('cannot close the surrounding script tag, and keeps the data intact', () => {
        const data = { name: '</script><script>alert(1)</script>' }

        const out = serializeJsonLd(data)

        expect(out).not.toContain('<')
        expect(JSON.parse(out)).toEqual(data)
    })
})
