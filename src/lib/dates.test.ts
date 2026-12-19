import { afterEach, describe, expect, it } from 'vitest'
import { setLocale } from '../i18n/t'
import { formatDateKey } from './dates'

describe('formatDateKey', () => {
  afterEach(() => {
    setLocale('sl')
  })

  it('formats dates in Slovenian by default', () => {
    setLocale('sl')
    expect(formatDateKey('2026-12-19')).toMatch(/dec/i)
  })

  it('formats dates in English when that language is active', () => {
    setLocale('en')
    expect(formatDateKey('2026-12-19')).toMatch(/Dec/)
  })
})
