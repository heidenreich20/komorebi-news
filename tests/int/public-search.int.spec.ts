import { describe, expect, it } from 'vitest'

import { normalizePublicSearchQuery } from '@/lib/publicContent'

describe('normalizePublicSearchQuery', () => {
  it('trims and collapses whitespace', () => {
    expect(normalizePublicSearchQuery('  K-pop   coreano  ')).toBe('K-pop coreano')
  })

  it('normalizes canonically equivalent Unicode text', () => {
    expect(normalizePublicSearchQuery('cafe\u0301')).toBe('café')
  })

  it('removes control characters and LIKE wildcard operators', () => {
    expect(normalizePublicSearchQuery('K%pop_\u0000 news')).toBe('K pop news')
  })

  it('rejects non-string input', () => {
    expect(normalizePublicSearchQuery(['kpop'])).toBe('')
    expect(normalizePublicSearchQuery(null)).toBe('')
  })

  it('caps input length without leaving trailing whitespace', () => {
    expect(normalizePublicSearchQuery(`${'a'.repeat(99)} b`)).toBe('a'.repeat(99))
  })
})
