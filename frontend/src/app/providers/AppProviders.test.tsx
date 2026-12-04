import { render, screen } from '@testing-library/react'
import { useQueryClient } from '@tanstack/react-query'
import { describe, expect, it } from 'vitest'

import { defaultAuthSession } from '@/features/auth/session'
import { queryClient } from '@/lib/query/queryClient'
import { AppProviders } from './AppProviders'

function QueryClientConsumer() {
  const client = useQueryClient()
  return <div>{client === queryClient ? 'same-client' : 'different-client'}</div>
}

describe('AppProviders', () => {
  it('provides the shared query client to descendants', () => {
    render(
      <AppProviders initialSession={defaultAuthSession}>
        <QueryClientConsumer />
      </AppProviders>,
    )

    expect(screen.getByText('same-client')).toBeInTheDocument()
  })
})
