import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithRouter } from '@/test/testUtils'

describe('router', () => {
  it('renders home page on root route', () => {
    renderWithRouter('/')
    expect(
      screen.getByRole('heading', { level: 1, name: /build your confidence in english/i }),
    ).toBeInTheDocument()
  })

  it('renders login page', () => {
    const { container } = renderWithRouter('/login')
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(container.textContent?.trim()).not.toBe('')
  })

  it('renders registration page', () => {
    renderWithRouter('/register')
    expect(screen.getByRole('heading', { name: 'Create account' })).toBeInTheDocument()
  })

  it('renders not found page for unknown route', () => {
    renderWithRouter('/missing-page')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to home' })).toHaveAttribute('href', '/')
  })
})
