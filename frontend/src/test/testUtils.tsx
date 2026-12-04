import { render } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactElement, ReactNode } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'

import { routes } from '@/app/router'
import { AuthProvider } from '@/features/auth/AuthProvider'
import { defaultAuthSession } from '@/features/auth/session'
import type { AuthSession } from '@/features/auth/types'

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
}

type RouterEntry = string | { pathname: string; search?: string; state?: unknown }

export function renderWithRouter(
  initialEntry: RouterEntry,
  initialSession: AuthSession = defaultAuthSession,
) {
  const queryClient = createTestQueryClient()
  const router = createMemoryRouter(routes, {
    initialEntries: [initialEntry as never],
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider initialSession={initialSession}>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>,
  )
}

export function renderWithProviders(
  ui: ReactElement,
  initialSession: AuthSession = defaultAuthSession,
) {
  const queryClient = createTestQueryClient()
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <AuthProvider initialSession={initialSession}>{children}</AuthProvider>
      </QueryClientProvider>
    )
  }
  return render(ui, { wrapper: Wrapper })
}
