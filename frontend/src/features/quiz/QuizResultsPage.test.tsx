import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'

import { AuthProvider } from '@/features/auth/AuthProvider'
import { QuizResultsPage } from '@/features/quiz/QuizResultsPage'
import { findCall, mockApi } from '@/test/apiMock'
import {
  backendAttemptAnswer,
  backendCourse,
  backendQuizAttempt,
  backendQuizSummary,
  backendStudentQuiz,
} from '@/test/fixtures'

const session = {
  status: 'authenticated' as const,
  user: {
    id: '55555555-5555-4555-8555-555555555555',
    email: 'student@example.com',
    firstName: 'Student',
    lastName: 'User',
    role: 'student' as const,
    isActive: true,
  },
}

let restoreApi: () => void = () => undefined

const submittedAttempt = {
  ...backendQuizAttempt,
  status: 'submitted' as const,
  submitted_at: '2026-11-21T10:05:00Z',
  score: 1,
}

const newAttempt = {
  ...backendQuizAttempt,
  id: '99999999-9999-4999-8999-999999999999',
}

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
})

const resultsPath = `/app/student/quizzes/${backendQuizSummary.id}/attempts/${backendQuizAttempt.id}/results`

function renderResults() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const router = createMemoryRouter(
    [
      {
        path: '/app/student/quizzes/:quizId/attempts/:attemptId/results',
        element: <QuizResultsPage />,
      },
      {
        path: '/app/student/quizzes/:quizId/attempts/:attemptId',
        element: <div>Taking attempt</div>,
      },
      {
        path: '/app/student/quizzes/:quizId/attempts',
        element: <div>Attempt history</div>,
      },
    ],
    { initialEntries: [resultsPath] },
  )
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider initialSession={session}>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>,
  )
}

function baseRoutes() {
  return [
    {
      method: 'GET' as const,
      url: `/quizzes/student/${backendQuizSummary.id}`,
      respond: () => ({ data: backendStudentQuiz }),
    },
    {
      method: 'GET' as const,
      url: `/quiz-attempts/my/${backendQuizAttempt.id}`,
      respond: () => ({ data: submittedAttempt }),
    },
    {
      method: 'GET' as const,
      url: `/quiz-attempts/my/${backendQuizAttempt.id}/answers`,
      respond: () => ({ data: [backendAttemptAnswer] }),
    },
  ]
}

describe('quiz results', () => {
  it('shows backend score, visibility rules, and no remaining attempts', async () => {
    const api = mockApi([
      ...baseRoutes(),
      {
        method: 'GET',
        url: '/quiz-attempts/my-attempts',
        respond: () => ({
          data: [
            submittedAttempt,
            { ...submittedAttempt, id: '99999999-9999-4999-8999-999999999998' },
          ],
        }),
      },
    ])
    restoreApi = api.restore

    renderResults()

    expect(await screen.findByRole('heading', { name: 'Attempt result' })).toBeInTheDocument()
    expect(screen.getByText(/Score:/)).toHaveTextContent('1')
    expect(screen.getByText(/Quiz questions:/)).toHaveTextContent('3')
    expect(screen.getByText(/Answers submitted:/)).toHaveTextContent('1')
    expect(screen.getByText('Correct')).toBeInTheDocument()
    expect(screen.getByText('Question 1: Which sentence uses present simple correctly?')).toBeInTheDocument()
    expect(screen.getByText('Question type: Multiple choice')).toBeInTheDocument()
    expect(
      screen.getByText('Pass/fail status is not provided by the backend.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Written explanations are not provided by the backend/),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Next steps' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Attempt history' })).toHaveAttribute(
      'href',
      `/app/student/quizzes/${backendQuizSummary.id}/attempts`,
    )
    expect(screen.getByRole('link', { name: 'Back to course' })).toHaveAttribute(
      'href',
      `/app/student/courses/${backendCourse.id}`,
    )
    expect(screen.getByText(/Maximum attempts reached: 2/)).toBeInTheDocument()
    expect(
      screen.getByText(/Attempts recorded for this quiz: 2 of 2/),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Retry quiz' })).toBeDisabled()
    expect(
      findCall(api.calls, 'GET', `/quiz-attempts/my/${backendQuizAttempt.id}/answers`),
    ).toBeDefined()
  })

  it('starts another attempt when the backend limit allows it', async () => {
    const api = mockApi([
      ...baseRoutes(),
      {
        method: 'GET',
        url: '/quiz-attempts/my-attempts',
        respond: () => ({ data: [submittedAttempt] }),
      },
      {
        method: 'POST',
        url: `/quiz-attempts/quiz/${backendQuizSummary.id}/start`,
        respond: () => ({ status: 201, data: newAttempt }),
      },
      {
        method: 'GET',
        url: `/quiz-attempts/my/${newAttempt.id}`,
        respond: () => ({ data: newAttempt }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderResults()

    const retryButton = await screen.findByRole('button', { name: 'Retry quiz' })
    expect(retryButton).toBeEnabled()
    await user.click(retryButton)

    expect(await screen.findByText('Taking attempt')).toBeInTheDocument()
    expect(
      findCall(api.calls, 'POST', `/quiz-attempts/quiz/${backendQuizSummary.id}/start`),
    ).toBeDefined()
  })

  it('shows quiz summary failures inline and retries them', async () => {
    let quizFails = true
    const api = mockApi([
      {
        method: 'GET',
        url: `/quizzes/student/${backendQuizSummary.id}`,
        respond: () =>
          quizFails
            ? { status: 404, data: { detail: 'Quiz summary unavailable' } }
            : { data: backendStudentQuiz },
      },
      ...baseRoutes().slice(1),
      {
        method: 'GET',
        url: '/quiz-attempts/my-attempts',
        respond: () => ({ data: [submittedAttempt] }),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderResults()

    expect(await screen.findByText('Quiz summary unavailable')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Unable to load quiz summary' }),
    ).toBeInTheDocument()

    quizFails = false
    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(
      await screen.findByRole('heading', { name: 'Attempt result' }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Quiz summary unavailable')).not.toBeInTheDocument()
  })
})
