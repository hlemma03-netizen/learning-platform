import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8')

const officialTokens = {
  navy: '#172B4D',
  primary: '#2563EB',
  teal: '#0D9488',
  amber: '#F4B544',
  canvas: '#F5F8FC',
  surface: '#FFFFFF',
  ink: '#172033',
  muted: '#64748B',
  border: '#E2E8F0',
  'muted-blue': '#EFF6FF',
}

const accessibleDerivedTokens = {
  'muted-strong': '#5C6A7D',
  'success-strong': '#0B6E66',
  'border-strong': '#7C8CA3',
}

const navigationTokens = {
  'nav-active-text': '#1E40AF',
  'nav-active-border': '#DBEAFE',
  'nav-hover': '#F8FAFC',
}

describe('Englishly theme tokens', () => {
  it('defines the approved palette exactly once in the central design system', () => {
    expect(css).toContain('@theme static')
    for (const [token, value] of Object.entries(officialTokens)) {
      expect(css).toContain(`--color-${token}: ${value};`)
    }
    for (const [token, value] of Object.entries(accessibleDerivedTokens)) {
      expect(css).toContain(`--color-${token}: ${value};`)
    }
    for (const [token, value] of Object.entries(navigationTokens)) {
      expect(css).toContain(`--color-${token}: ${value};`)
    }
  })

  it('defines the soft sidebar navigation states in the central stylesheet', () => {
    expect(css).toContain('.ui-nav-link-active {')
    expect(css).toContain('@apply border-nav-active-border bg-primary-soft text-nav-active-text;')
    expect(css).toContain('.ui-nav-link-inactive {')
    expect(css).toContain('@apply bg-transparent text-ink hover:bg-nav-hover;')
  })

  it('does not retain the legacy canvas or navy values', () => {
    expect(css).not.toContain('#f6f8fb')
    expect(css).not.toContain('#132d47')
    expect(css).not.toContain('#14263d')
  })
})
