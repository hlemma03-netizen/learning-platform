import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { accessTokenStore } from '@/features/auth/accessToken'
import { quizAnswerDraftKey } from '@/features/quiz/quizAnswerDraftStorage'
import { findCall, mockApi } from '@/test/apiMock'
import {
  backendAttemptAnswer,
  backendQuestionOptionOne,
  backendQuestionOptionTwo,
  backendQuizAttempt,
  backendQuizSummary,
  backendStudentQuiz,
} from '@/test/fixtures'
import { renderLearningRoute } from '@/test/learningTestUtils'

let restoreApi: () => void = () => undefined

const activeAttempt = {
  ...backendQuizAttempt,
  started_at: new Date().toISOString(),
}

const submittedAttempt = {
  ...backendQuizAttempt,
  status: 'submitted' as const,
  submitted_at: '2026-11-21T10:05:00Z',
  score: 1,
}

const attemptPath = `/app/student/quizzes/${backendQuizSummary.id}/attempts/${backendQuizAttempt.id}`
const submitUrl = `/quiz-attempts/${backendQuizAttempt.id}/submit`
const answersUrl = `/quiz-attempts/my/${backendQuizAttempt.id}/answers`
const draftKey = quizAnswerDraftKey(backendQuizAttempt.id)

const quizRoute = {
  method: 'GET' as const,
  url: `/quizzes/student/${backendQuizSummary.id}`,
  respond: () => ({ data: backendStudentQuiz }),
}
const attemptRoute = {
  method: 'GET' as const,
  url: `/quiz-attempts/my/${backendQuizAttempt.id}`,
  respond: () => ({ data: activeAttempt }),
}
const submittedAttemptRoute = {
  method: 'GET' as const,
  url: `/quiz-attempts/my/${backendQuizAttempt.id}`,
  respond: () => ({ data: submittedAttempt }),
}
const emptyAnswersRoute = {
  method: 'GET' as const,
  url: answersUrl,
  respond: () => ({ data: [] }),
}
const savedAnswersRoute = {
  method: 'GET' as const,
  url: answersUrl,
  respond: () => ({ data: [backendAttemptAnswer] }),
}
const resultAttemptsRoute = {
  method: 'GET' as const,
  url: '/quiz-attempts/my-attempts',
  respond: () => ({ data: [submittedAttempt] }),
}

function createAttemptFlow(startAttempt: typeof backendQuizAttempt) {
  let finalized = false
  return {
    attemptRoute: {
      method: 'GET' as const,
      url: `/quiz-attempts/my/${backendQuizAttempt.id}`,
      respond: () => ({ data: finalized ? submittedAttempt : startAttempt }),
    },
    submitSuccessRoute: {
      method: 'POST' as const,
      url: submitUrl,
      respond: () => {
        finalized = true
        return { data: submittedAttempt }
      },
    },
    finalize: () => {
      finalized = true
    },
  }
}

afterEach(() => {
  restoreApi()
  restoreApi = () => undefined
  accessTokenStore.clear()
  window.sessionStorage.clear()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('quiz taking', () => {
  it('submits selected answers and omits unanswered questions', async () => {
    const flow = createAttemptFlow(activeAttempt)
    const api = mockApi([
      quizRoute,
      flow.attemptRoute,
      flow.submitSuccessRoute,
      savedAnswersRoute,
      resultAttemptsRoute,
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(attemptPath)

    expect(await screen.findByText('Which sentence uses present simple correctly?')).toBeInTheDocument()
    expect(screen.queryByText('Correct')).not.toBeInTheDocument()
    expect(screen.getByText('Showing question 1 of 3.')).toBeInTheDocument()
    expect(
      screen.getByText(/Saved answers from this attempt were restored/),
    ).toBeInTheDocument()

    await user.click(screen.getByLabelText(backendQuestionOptionOne.option_text))
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(await screen.findByText('The Past Simple describes finished actions.')).toBeInTheDocument()
    expect(screen.getByText('Showing question 2 of 3.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.type(screen.getByLabelText('Your answer'), 'I will study tomorrow.')
    await user.click(screen.getByRole('button', { name: 'Submit quiz' }))
    expect(screen.getByText(/1 question is unanswered/)).toBeInTheDocument()
    expect(
      screen.getByText(/Submitting ends this attempt and takes you to the result page/),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Submit anyway' }))

    expect(await screen.findByRole('heading', { name: 'Attempt result' })).toBeInTheDocument()
    expect(findCall(api.calls, 'POST', submitUrl)?.data).toEqual({
      answers: [
        {
          question_id: backendStudentQuiz.questions[0].id,
          selected_option_id: backendQuestionOptionOne.id,
        },
        {
          question_id: backendStudentQuiz.questions[2].id,
          answer_text: 'I will study tomorrow.',
        },
      ],
    })
  }, 10000)

  it('shows question position, timer semantics, and direct question navigation', async () => {
    restoreApi = mockApi([quizRoute, attemptRoute, emptyAnswersRoute]).restore
    const user = userEvent.setup()

    renderLearningRoute(attemptPath)

    expect(await screen.findByText('Showing question 1 of 3.')).toBeInTheDocument()
    expect(screen.getByRole('timer', { name: 'Time remaining' })).toBeInTheDocument()
    expect(
      screen.getByText(/timer started when this attempt was created and cannot be paused/),
    ).toBeInTheDocument()
    expect(
      screen.getByText('No saved answers found. Answers are kept in this browser until you submit.'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Question 3, Unanswered' }))

    expect(await screen.findByText('Write one sentence about your plans.')).toBeInTheDocument()
    expect(screen.getByText('Showing question 3 of 3.')).toBeInTheDocument()
    expect(screen.getByText(/^Short answer · 2 points$/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Previous' }))

    expect(await screen.findByText('The Past Simple describes finished actions.')).toBeInTheDocument()
    expect(screen.getByText('Showing question 2 of 3.')).toBeInTheDocument()
  })

  it('changes answers and prevents duplicate submissions', async () => {
    const api = mockApi([
      quizRoute,
      attemptRoute,
      emptyAnswersRoute,
      {
        method: 'POST',
        url: submitUrl,
        respond: () => new Promise(() => undefined),
      },
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(attemptPath)

    const firstOption = await screen.findByLabelText(backendQuestionOptionOne.option_text)
    const secondOption = screen.getByLabelText(backendQuestionOptionTwo.option_text)
    await user.click(firstOption)
    expect(firstOption).toBeChecked()

    await user.click(secondOption)
    expect(secondOption).toBeChecked()
    expect(firstOption).not.toBeChecked()

    const submitButton = screen.getByRole('button', { name: 'Submit quiz' })
    await user.click(submitButton)
    expect(screen.getByText(/2 questions are unanswered/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Submit anyway' }))
    expect(screen.getByRole('button', { name: 'Submitting...' })).toBeDisabled()
    await user.click(submitButton)

    expect(
      api.calls.filter((call) => call.method === 'POST' && call.url === submitUrl),
    ).toHaveLength(1)
  })

  it('auto-submits current answers when the backend time limit elapses', async () => {
    const nowSpy = vi
      .spyOn(Date, 'now')
      .mockReturnValue(new Date('2026-11-21T10:04:58Z').getTime())
    const flow = createAttemptFlow(backendQuizAttempt)
    const api = mockApi([
      quizRoute,
      flow.attemptRoute,
      savedAnswersRoute,
      flow.submitSuccessRoute,
      resultAttemptsRoute,
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(attemptPath)

    expect(await screen.findByText('Which sentence uses present simple correctly?')).toBeInTheDocument()
    await user.click(screen.getByLabelText(backendQuestionOptionOne.option_text))

    nowSpy.mockReturnValue(new Date('2026-11-21T10:05:01Z').getTime())

    expect(await screen.findByRole('heading', { name: 'Attempt result' })).toBeInTheDocument()
    expect(findCall(api.calls, 'POST', submitUrl)?.data).toEqual({
      answers: [
        {
          question_id: backendStudentQuiz.questions[0].id,
          selected_option_id: backendQuestionOptionOne.id,
        },
      ],
    })
  }, 10000)

  it('restores local answers only when the server has no saved answers', async () => {
    window.sessionStorage.setItem(
      draftKey,
      JSON.stringify({
        [backendStudentQuiz.questions[0].id]: {
          selectedOptionId: backendQuestionOptionOne.id,
        },
      }),
    )
    restoreApi = mockApi([quizRoute, attemptRoute, emptyAnswersRoute]).restore

    renderLearningRoute(attemptPath)

    await waitFor(() =>
      expect(
        screen.getByLabelText(backendQuestionOptionOne.option_text),
      ).toBeChecked(),
    )
    expect(
      screen.getByText(/Answers you entered earlier in this browser were restored/),
    ).toBeInTheDocument()
  })

  it('restores saved server answers and ignores a conflicting local draft', async () => {
    window.sessionStorage.setItem(
      draftKey,
      JSON.stringify({
        [backendStudentQuiz.questions[0].id]: {
          selectedOptionId: backendQuestionOptionTwo.id,
        },
      }),
    )
    restoreApi = mockApi([quizRoute, attemptRoute, savedAnswersRoute]).restore

    renderLearningRoute(attemptPath)

    expect(
      await screen.findByLabelText(backendQuestionOptionOne.option_text),
    ).toBeChecked()
    expect(screen.getByLabelText(backendQuestionOptionTwo.option_text)).not.toBeChecked()
    expect(
      screen.getByText(/Saved answers from this attempt were restored/),
    ).toBeInTheDocument()
    await waitFor(() =>
      expect(window.sessionStorage.getItem(draftKey)).toBeNull(),
    )
  })

  it('handles malformed stored answers without blocking the quiz', async () => {
    window.sessionStorage.setItem(draftKey, '{not json')
    restoreApi = mockApi([quizRoute, attemptRoute, emptyAnswersRoute]).restore

    renderLearningRoute(attemptPath)

    expect(
      await screen.findByLabelText(backendQuestionOptionOne.option_text),
    ).not.toBeChecked()
    expect(
      screen.getByText('No saved answers found. Answers are kept in this browser until you submit.'),
    ).toBeInTheDocument()
    await waitFor(() =>
      expect(window.sessionStorage.getItem(draftKey)).toBeNull(),
    )
  })

  it('clears the draft after a successful submission', async () => {
    window.sessionStorage.setItem(
      draftKey,
      JSON.stringify({
        [backendStudentQuiz.questions[0].id]: {
          selectedOptionId: backendQuestionOptionOne.id,
        },
      }),
    )
    const flow = createAttemptFlow(activeAttempt)
    restoreApi = mockApi([
      quizRoute,
      flow.attemptRoute,
      emptyAnswersRoute,
      flow.submitSuccessRoute,
      savedAnswersRoute,
      resultAttemptsRoute,
    ]).restore
    const user = userEvent.setup()

    renderLearningRoute(attemptPath)

    await waitFor(() =>
      expect(
        screen.getByLabelText(backendQuestionOptionOne.option_text),
      ).toBeChecked(),
    )
    await user.click(screen.getByRole('button', { name: 'Submit quiz' }))
    await user.click(screen.getByRole('button', { name: 'Submit anyway' }))

    expect(await screen.findByRole('heading', { name: 'Attempt result' })).toBeInTheDocument()
    expect(window.sessionStorage.getItem(draftKey)).toBeNull()
  }, 10000)

  it('redirects to results and clears the draft when the attempt is already finalized', async () => {
    window.sessionStorage.setItem(
      draftKey,
      JSON.stringify({
        [backendStudentQuiz.questions[0].id]: {
          selectedOptionId: backendQuestionOptionOne.id,
        },
      }),
    )
    restoreApi = mockApi([
      quizRoute,
      submittedAttemptRoute,
      savedAnswersRoute,
      resultAttemptsRoute,
    ]).restore

    renderLearningRoute(attemptPath)

    expect(await screen.findByRole('heading', { name: 'Attempt result' })).toBeInTheDocument()
    expect(window.sessionStorage.getItem(draftKey)).toBeNull()
  })

  it('retries a failed automatic submission with current answers and blocks concurrent submits', async () => {
    const nowSpy = vi
      .spyOn(Date, 'now')
      .mockReturnValue(new Date('2026-11-21T10:04:58Z').getTime())
    let submitCount = 0
    const flow = createAttemptFlow(backendQuizAttempt)
    const api = mockApi([
      quizRoute,
      flow.attemptRoute,
      emptyAnswersRoute,
      {
        method: 'POST',
        url: submitUrl,
        respond: () => {
          submitCount += 1
          if (submitCount === 1) {
            return {
              status: 409,
              data: { detail: 'This quiz attempt has already been submitted' },
            }
          }
          flow.finalize()
          return new Promise((resolve) => {
            window.setTimeout(() => resolve({ data: submittedAttempt }), 50)
          })
        },
      },
      resultAttemptsRoute,
    ])
    restoreApi = api.restore
    const user = userEvent.setup()

    renderLearningRoute(attemptPath)

    await user.click(
      await screen.findByLabelText(backendQuestionOptionOne.option_text),
    )
    nowSpy.mockReturnValue(new Date('2026-11-21T10:05:01Z').getTime())

    expect(await screen.findByText(/automatic submission failed/i)).toBeInTheDocument()
    expect(
      screen.getByText(/This quiz attempt has already been submitted/),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Submit quiz' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Retry submission' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View results' })).toHaveAttribute(
      'href',
      `/app/student/quizzes/${backendQuizSummary.id}/attempts/${backendQuizAttempt.id}/results`,
    )

    await user.click(screen.getByLabelText(backendQuestionOptionTwo.option_text))
    await user.click(screen.getByRole('button', { name: 'Retry submission' }))

    const pendingButton = await screen.findByRole('button', {
      name: 'Submitting...',
    })
    expect(pendingButton).toBeDisabled()
    await user.click(pendingButton)

    expect(await screen.findByRole('heading', { name: 'Attempt result' })).toBeInTheDocument()

    const submitCalls = api.calls.filter(
      (call) => call.method === 'POST' && call.url === submitUrl,
    )
    expect(submitCalls).toHaveLength(2)
    expect(submitCalls[0].data).toEqual({
      answers: [
        {
          question_id: backendStudentQuiz.questions[0].id,
          selected_option_id: backendQuestionOptionOne.id,
        },
      ],
    })
    expect(submitCalls[1].data).toEqual({
      answers: [
        {
          question_id: backendStudentQuiz.questions[0].id,
          selected_option_id: backendQuestionOptionTwo.id,
        },
      ],
    })
  }, 10000)
})
