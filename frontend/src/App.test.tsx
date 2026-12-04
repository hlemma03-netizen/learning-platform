import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'

import App from './App'
import { AuthProvider } from '@/features/auth/AuthProvider'
import { defaultAuthSession } from '@/features/auth/session'

describe('App', () => {
  it('renders the home page heading', () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider initialSession={defaultAuthSession}>
          <MemoryRouter>
            <App />
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>,
    )

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /build your confidence in english/i,
      }),
    ).toBeInTheDocument()
  })
})
