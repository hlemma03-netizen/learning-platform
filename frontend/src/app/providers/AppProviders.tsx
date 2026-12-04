import type { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'

import { AuthProvider } from '@/features/auth/AuthProvider'
import type { AuthSession } from '@/features/auth/types'
import { installAuthInterceptors } from '@/lib/api/authInterceptors'
import { queryClient } from '@/lib/query/queryClient'

installAuthInterceptors()

interface AppProvidersProps {
  children: ReactNode
  initialSession?: AuthSession
}

export function AppProviders({ children, initialSession }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider initialSession={initialSession}>{children}</AuthProvider>
    </QueryClientProvider>
  )
}
