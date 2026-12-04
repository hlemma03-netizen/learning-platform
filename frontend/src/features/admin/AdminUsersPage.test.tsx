import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { findCall, mockApi } from '@/test/apiMock'
import { backendAdminUser } from '@/test/fixtures'
import { adminSession, renderLearningRoute } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

const users = [
  backendAdminUser,
  ...Array.from({ length: 9 }, (_, index) => ({
    id: `${String(index + 1).padStart(8, '0')}-0000-4000-8000-000000000000`,
    email: `user${index + 1}@example.com`,
    first_name: index === 0 ? 'Ada' : index === 1 ? 'Grace' : `Learner ${index + 1}`,
    last_name: index === 0 ? 'Lovelace' : index === 1 ? 'Hopper' : 'Account',
    role: index % 2 === 0 ? ('teacher' as const) : ('student' as const),
    is_active: index !== 1,
  })),
]

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

function mockUsers(data = users) {
  const api = mockApi([
    { method: 'GET', url: '/admin/users', respond: () => ({ data }) },
  ])
  restoreApi = api.restore
  return api
}

describe('admin users page', () => {
  it('renders the backend user list with authenticated requests', async () => {
    const api = mockUsers()

    renderLearningRoute('/app/admin/users', adminSession)

    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument()
    expect(screen.getByText('Grace Hopper')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'View details' }).length).toBe(8)
    expect(findCall(api.calls, 'GET', '/admin/users')?.authorization).toBe('Bearer test-token')
  })

  it('filters users by search term, role, and status', async () => {
    mockUsers()
    const user = userEvent.setup()

    renderLearningRoute('/app/admin/users', adminSession)
    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Search users'), 'Grace')
    expect(screen.getByText('Grace Hopper')).toBeInTheDocument()
    expect(screen.queryByText('Ada Lovelace')).not.toBeInTheDocument()

    await user.clear(screen.getByLabelText('Search users'))
    await user.selectOptions(screen.getByLabelText('Role'), 'teacher')
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument()
    expect(screen.queryByText('Grace Hopper')).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Status'), 'inactive')
    expect(screen.getByText('No matching users')).toBeInTheDocument()
  })

  it('paginates the locally loaded user list', async () => {
    mockUsers()
    const user = userEvent.setup()

    renderLearningRoute('/app/admin/users', adminSession)
    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument()
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Next page' }))

    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument()
    expect(screen.queryByText('Ada Lovelace')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled()
  })

  it('shows an empty state when the API returns no users', async () => {
    mockUsers([])

    renderLearningRoute('/app/admin/users', adminSession)

    expect(await screen.findByText('No users found')).toBeInTheDocument()
  })

  it('shows an error state when users cannot be loaded', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/admin/users',
        respond: () => ({ status: 403, data: { detail: 'Admin access required' } }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/admin/users', adminSession)

    expect(await screen.findByRole('alert')).toHaveTextContent('Admin access required')
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
  })
})
