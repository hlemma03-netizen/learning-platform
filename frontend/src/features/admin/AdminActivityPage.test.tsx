import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { findCall, mockApi } from '@/test/apiMock'
import {
  backendAdminSubmission,
  backendAttemptAnswer,
  backendSubmittedQuizAttempt,
} from '@/test/fixtures'
import { adminSession, renderLearningRoute } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
})

describe('admin activity', () => {
  it('renders raw submissions and quiz attempts', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/admin/submissions',
        respond: () => ({ data: [backendAdminSubmission] }),
      },
      {
        method: 'GET',
        url: '/admin/quiz-attempts',
        respond: () => ({ data: [backendSubmittedQuizAttempt] }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/admin/activity', adminSession)

    expect(await screen.findByText('I will travel to London.')).toBeInTheDocument()
    expect(screen.getByText('Assignment submissions')).toBeInTheDocument()
    expect(screen.getByText('Quiz attempts')).toBeInTheDocument()
    expect(screen.getByText('Score: 1')).toBeInTheDocument()
    expect(findCall(api.calls, 'GET', '/admin/submissions')).toBeDefined()
    expect(findCall(api.calls, 'GET', '/admin/quiz-attempts')).toBeDefined()
  })

  it('loads answers only after an attempt is selected', async () => {
    const api = mockApi([
      { method: 'GET', url: '/admin/submissions', respond: () => ({ data: [] }) },
      {
        method: 'GET',
        url: '/admin/quiz-attempts',
        respond: () => ({ data: [backendSubmittedQuizAttempt] }),
      },
      {
        method: 'GET',
        url: `/admin/quiz-attempts/${backendSubmittedQuizAttempt.id}/answers`,
        respond: () => ({ data: [backendAttemptAnswer] }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute('/app/admin/activity', adminSession)
    expect(await screen.findByRole('button', { name: 'View answers' })).toBeInTheDocument()
    expect(screen.getByText('No attempt selected')).toBeInTheDocument()
    expect(
      screen.queryByRole('status', { name: 'Loading attempt answers' }),
    ).not.toBeInTheDocument()
    expect(
      findCall(api.calls, 'GET', `/admin/quiz-attempts/${backendSubmittedQuizAttempt.id}/answers`),
    ).toBeUndefined()

    await user.click(screen.getByRole('button', { name: 'View answers' }))

    expect(await screen.findByText(backendAttemptAnswer.selected_option_id!)).toBeInTheDocument()
    expect(
      findCall(api.calls, 'GET', `/admin/quiz-attempts/${backendSubmittedQuizAttempt.id}/answers`),
    ).toBeDefined()
  })

  it('shows empty states for empty backend lists', async () => {
    const api = mockApi([
      { method: 'GET', url: '/admin/submissions', respond: () => ({ data: [] }) },
      { method: 'GET', url: '/admin/quiz-attempts', respond: () => ({ data: [] }) },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/admin/activity', adminSession)

    expect(await screen.findByText('No submissions')).toBeInTheDocument()
    expect(screen.getByText('No quiz attempts')).toBeInTheDocument()
  })

  it('shows an error when activity requests fail', async () => {
    const api = mockApi([
      {
        method: 'GET',
        url: '/admin/submissions',
        respond: () => ({ status: 403, data: { detail: 'Admin access required' } }),
      },
      {
        method: 'GET',
        url: '/admin/quiz-attempts',
        respond: () => ({ status: 403, data: { detail: 'Admin access required' } }),
      },
    ])
    restoreApi = api.restore

    renderLearningRoute('/app/admin/activity', adminSession)

    expect((await screen.findAllByRole('alert')).length).toBeGreaterThan(1)
    expect(api.calls.length).toBeGreaterThan(0)
  })
})
