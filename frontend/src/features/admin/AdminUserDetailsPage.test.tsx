import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { adminUserId, backendAdminUser, backendStudentUser } from '@/test/fixtures'
import { findCall, mockApi, type MockRoute } from '@/test/apiMock'
import { adminSession, renderLearningRoute } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

function detailRoutes(
  users = [backendAdminUser, backendStudentUser],
  overrides: Partial<Record<'role' | 'status', MockRoute>> = {},
): MockRoute[] {
  const roleRoute: MockRoute = overrides.role ?? {
    method: 'PATCH',
    url: `/admin/users/${backendStudentUser.id}/role`,
    respond: (config) => ({
      data: { ...backendStudentUser, role: (config.data as { role: 'teacher' }).role },
    }),
  }
  const statusRoute: MockRoute = overrides.status ?? {
    method: 'PATCH',
    url: `/admin/users/${backendStudentUser.id}/status`,
    respond: (config) => ({
      data: {
        ...backendStudentUser,
        is_active: (config.data as { is_active: boolean }).is_active,
      },
    }),
  }
  return [
    { method: 'GET', url: '/admin/users', respond: () => ({ data: users }) },
    roleRoute,
    statusRoute,
  ]
}

describe('admin user details', () => {
  it('renders only supported account fields', async () => {
    const api = mockApi(detailRoutes())
    restoreApi = api.restore

    renderLearningRoute(`/app/admin/users/${backendStudentUser.id}`, adminSession)

    expect(await screen.findByText('student@example.com')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'User Details' })).toBeInTheDocument()
    expect(screen.getByText(backendStudentUser.id)).toBeInTheDocument()
    expect(screen.getByText('Active')).toBeInTheDocument()
    expect(screen.queryByText(/Joined/)).not.toBeInTheDocument()
  })

  it('validates the role form before submitting', async () => {
    const api = mockApi(detailRoutes())
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(`/app/admin/users/${backendStudentUser.id}`, adminSession)
    expect(await screen.findByLabelText('Role')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'superuser' } })
    await user.click(screen.getByRole('button', { name: 'Save role' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid option')
    expect(findCall(api.calls, 'PATCH', `/admin/users/${backendStudentUser.id}/role`)).toBeUndefined()
  })

  it('updates a role and sends the backend payload', async () => {
    const api = mockApi(detailRoutes())
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(`/app/admin/users/${backendStudentUser.id}`, adminSession)
    expect(await screen.findByLabelText('Role')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Role'), 'teacher')
    await user.click(screen.getByRole('button', { name: 'Save role' }))

    expect(await screen.findByText('Role updated.')).toBeInTheDocument()
    expect(
      findCall(api.calls, 'PATCH', `/admin/users/${backendStudentUser.id}/role`)?.data,
    ).toEqual({ role: 'teacher' })
  })

  it('shows a failed role mutation', async () => {
    const api = mockApi(
      detailRoutes([backendAdminUser, backendStudentUser], {
        role: {
          method: 'PATCH',
          url: `/admin/users/${backendStudentUser.id}/role`,
          respond: () => ({ status: 400, data: { detail: 'Role change rejected' } }),
        },
      }),
    )
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(`/app/admin/users/${backendStudentUser.id}`, adminSession)
    expect(await screen.findByLabelText('Role')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Role'), 'teacher')
    await user.click(screen.getByRole('button', { name: 'Save role' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Role change rejected')
  })

  it('requires confirmation before deactivating an account', async () => {
    const api = mockApi(detailRoutes())
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(`/app/admin/users/${backendStudentUser.id}`, adminSession)
    expect(await screen.findByRole('button', { name: 'Deactivate user' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Deactivate user' }))
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText(/Deactivate student@example.com/)).toBeInTheDocument()
    expect(findCall(api.calls, 'PATCH', `/admin/users/${backendStudentUser.id}/status`)).toBeUndefined()

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(findCall(api.calls, 'PATCH', `/admin/users/${backendStudentUser.id}/status`)).toBeUndefined()

    await user.click(screen.getByRole('button', { name: 'Deactivate user' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Deactivate' }))

    await waitFor(() =>
      expect(
        findCall(api.calls, 'PATCH', `/admin/users/${backendStudentUser.id}/status`)?.data,
      ).toEqual({ is_active: false }),
    )
    expect(await screen.findByText('User deactivated.')).toBeInTheDocument()
  })

  it('blocks changing or deactivating the signed-in admin account', async () => {
    const api = mockApi(detailRoutes([backendAdminUser, backendStudentUser]))
    restoreApi = api.restore

    renderLearningRoute(`/app/admin/users/${adminUserId}`, adminSession)

    expect(await screen.findByLabelText('Role')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Save role' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Deactivate user' })).toBeDisabled()
    expect(screen.getByText('You cannot change your own admin role.')).toBeInTheDocument()
    expect(screen.getByText('You cannot deactivate your own account.')).toBeInTheDocument()
  })
})
