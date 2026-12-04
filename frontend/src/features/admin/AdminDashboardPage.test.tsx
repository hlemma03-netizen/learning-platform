import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { mockApi } from '@/test/apiMock'
import { backendAdminStats } from '@/test/fixtures'
import { adminSession, renderLearningRoute } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

describe('admin dashboard', () => {
  it('shows a loading state', () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/admin/stats',
        respond: () => new Promise(() => undefined),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/admin', adminSession)

    expect(screen.getByRole('status', { name: 'Loading admin dashboard' })).toBeInTheDocument()
  })

  it('renders real platform statistics', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/admin/stats',
        respond: () => ({ data: backendAdminStats }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/admin', adminSession)

    expect(await screen.findByText('Total users')).toBeInTheDocument()
    expect(screen.getAllByText('3')).toHaveLength(2)
    expect(screen.getByText('Published courses')).toBeInTheDocument()
    expect(screen.getAllByText('1').length).toBeGreaterThan(0)
    expect(screen.getByRole('link', { name: 'Submission and quiz activity' })).toHaveAttribute(
      'href',
      '/app/admin/activity',
    )
  })

  it('renders zero-value statistics from the API', async () => {
    const zeroStats = Object.fromEntries(
      Object.keys(backendAdminStats).map((key) => [key, 0]),
    )
    const api = mockApi([
      {
        method: 'GET',
        url: '/admin/stats',
        respond: () => ({ data: zeroStats }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/admin', adminSession)

    expect(await screen.findByText('Total users')).toBeInTheDocument()
    expect(screen.getAllByText('0')).toHaveLength(12)
  })

  it('shows an error with retry when statistics fail', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/admin/stats',
        respond: () => ({ status: 500, data: { detail: 'Stats unavailable' } }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/admin', adminSession)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'An unexpected server error occurred.',
    )
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
  })
})
