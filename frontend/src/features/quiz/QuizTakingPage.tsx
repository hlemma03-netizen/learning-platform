import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useParams } from 'react-router'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { QuizCountdown } from '@/features/quiz/QuizCountdown'
import { QuizQuestion } from '@/features/quiz/components/QuizQuestion'
import {
  clearQuizAnswerDraft,
  readQuizAnswerDraft,
  writeQuizAnswerDraft,
} from '@/features/quiz/quizAnswerDraftStorage'
import {
  useQuizAttempt,
  useQuizAttemptAnswers,
  useStudentQuiz,
  useSubmitQuizAttempt,
} from '@/features/quiz/hooks'
import { isApiError } from '@/lib/api/error'
import type {
  AnswerSubmitPayload,
  AttemptAnswer,
  QuizAnswerDraft,
  QuizAttempt,
  StudentQuiz,
  StudentQuizQuestion,
} from '@/features/quiz/types'

function isAnswered(question: StudentQuizQuestion, answer?: QuizAnswerDraft) {
  if (!answer) return false
  if (question.questionType === 'short_answer') {
    return Boolean(answer.answerText?.trim())
  }
  return Boolean(answer.selectedOptionId)
}

function buildPayload(
  questions: StudentQuizQuestion[],
  source: Record<string, QuizAnswerDraft>,
): AnswerSubmitPayload[] {
  return questions.flatMap<AnswerSubmitPayload>((question) => {
    const answer = source[question.id]
    if (!answer) return []
    if (question.questionType === 'short_answer') {
      const answerText = answer.answerText?.trim()
      return answerText
        ? [{ question_id: question.id, answer_text: answerText }]
        : []
    }
    return answer.selectedOptionId
      ? [
          {
            question_id: question.id,
            selected_option_id: answer.selectedOptionId,
          },
        ]
      : []
  })
}

function answersFromServer(
  answers: AttemptAnswer[],
): Record<string, QuizAnswerDraft> {
  return answers.reduce<Record<string, QuizAnswerDraft>>((collected, answer) => {
    if (answer.selectedOptionId) {
      collected[answer.questionId] = {
        selectedOptionId: answer.selectedOptionId,
      }
    } else if (answer.answerText) {
      collected[answer.questionId] = { answerText: answer.answerText }
    }
    return collected
  }, {})
}

interface QuizTakingContentProps {
  quiz: StudentQuiz
  attempt: QuizAttempt
  serverAnswers: AttemptAnswer[]
  canRestoreDraft: boolean
  canPersistDraft: boolean
  onSubmitted: () => void
}

function QuizTakingContent({
  quiz,
  attempt,
  serverAnswers,
  canRestoreDraft,
  canPersistDraft,
  onSubmitted,
}: QuizTakingContentProps) {
  const submit = useSubmitQuizAttempt(attempt.id, quiz.id)
  const [initialState] = useState<{
    answers: Record<string, QuizAnswerDraft>
    source: 'server' | 'draft' | 'new'
  }>(() => {
    const restoredDraft = canRestoreDraft ? readQuizAnswerDraft(attempt.id) : null
    if (serverAnswers.length > 0) {
      return {
        answers: answersFromServer(serverAnswers),
        source: 'server' as const,
      }
    }
    if (restoredDraft) {
      return { answers: restoredDraft, source: 'draft' as const }
    }
    return { answers: {}, source: 'new' as const }
  })
  const [answers, setAnswers] = useState(initialState.answers)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [submitError, setSubmitError] = useState('')
  const [showSubmitConfirmation, setShowSubmitConfirmation] = useState(false)
  const [finalizedElsewhere, setFinalizedElsewhere] = useState(false)
  const answersRef = useRef(answers)
  const submittedRef = useRef(false)

  useEffect(() => {
    answersRef.current = answers
    if (canPersistDraft) writeQuizAnswerDraft(attempt.id, answers)
  }, [answers, attempt.id, canPersistDraft])

  const runSubmit = useCallback(
    (source: 'manual' | 'auto' | 'retry' = 'manual') => {
      if (submittedRef.current || submit.isPending) return
      submittedRef.current = true
      setSubmitError('')
      setFinalizedElsewhere(false)

      submit.mutate(buildPayload(quiz.questions, answersRef.current), {
        onSuccess: (result) => {
          if (result.status !== 'submitted') {
            submittedRef.current = false
            setSubmitError('The attempt was not graded. Please try again.')
            return
          }
          clearQuizAnswerDraft(attempt.id)
          onSubmitted()
        },
        onError: (caught) => {
          submittedRef.current = false
          const apiError = isApiError(caught) ? caught : undefined
          const message =
            apiError?.message || 'Unable to submit the quiz. Please try again.'
          const isConflict =
            apiError?.status === 400 || apiError?.status === 409
          const detail = isConflict
            ? `${message} The server has finalized this attempt; open the results page to view the saved outcome.`
            : message
          setFinalizedElsewhere(isConflict)
          setSubmitError(
            source === 'auto'
              ? `Automatic submission failed: ${detail}`
              : detail,
          )
        },
      })
    },
    [attempt.id, onSubmitted, quiz.questions, submit],
  )

  const handleTimerExpire = useCallback(() => {
    runSubmit('auto')
  }, [runSubmit])

  const hasTimeLimit = quiz.timeLimitMinutes !== null
  const questions = quiz.questions
  const currentQuestion = questions[currentIndex]
  const answeredCount = questions.filter((question) =>
    isAnswered(question, answers[question.id]),
  ).length
  const unansweredCount = questions.length - answeredCount
  const draftNotice =
    initialState.source === 'server'
      ? 'Saved answers from this attempt were restored. Any local draft was ignored.'
      : initialState.source === 'draft'
        ? 'Answers you entered earlier in this browser were restored.'
        : 'No saved answers found. Answers are kept in this browser until you submit.'

  function handleSubmitClick() {
    if (submit.isPending) return
    if (unansweredCount > 0 && !showSubmitConfirmation) {
      setShowSubmitConfirmation(true)
      return
    }
    setShowSubmitConfirmation(false)
    runSubmit('manual')
  }

  function handleAnswerChange(
    question: StudentQuizQuestion,
    next: QuizAnswerDraft,
  ) {
    setShowSubmitConfirmation(false)
    const updated = { ...answersRef.current }
    if (question.questionType === 'short_answer' && !next.answerText?.trim()) {
      delete updated[question.id]
    } else {
      updated[question.id] = { ...updated[question.id], ...next }
    }
    answersRef.current = updated
    setAnswers(updated)
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title={quiz.title}
        description="Answer the questions, then submit. You can return to any question before submitting."
        actions={
          hasTimeLimit ? (
            <QuizCountdown
              startedAt={attempt.startedAt}
              timeLimitMinutes={quiz.timeLimitMinutes ?? 0}
              onExpire={handleTimerExpire}
            />
          ) : undefined
        }
      />

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="ui-badge-strong">
              {answeredCount} of {questions.length} answered
            </span>
            <p className="mt-2 text-xs text-muted-strong">
              {questions.length === 0
                ? 'No questions to answer.'
                : `Showing question ${currentIndex + 1} of ${questions.length}.`}
            </p>
          </div>
          <p className="text-xs font-medium text-muted-strong">
            {unansweredCount === 0
              ? 'All questions answered. You can submit.'
              : `${unansweredCount} still unanswered.`}
          </p>
        </div>
        <ProgressBar
          value={questions.length === 0 ? 0 : (answeredCount / questions.length) * 100}
          label="Quiz questions answered"
        />
        <p className="ui-hint">{draftNotice}</p>
        <p className="ui-hint">
          {hasTimeLimit
            ? `The ${quiz.timeLimitMinutes} minute timer started when this attempt was created and cannot be paused. At 00:00, your current answers are submitted automatically.`
            : 'This quiz has no time limit. Submit manually when you are finished.'}
        </p>
      </Card>

      {questions.length === 0 ? (
        <Card>
          <p className="text-sm text-muted-strong">
            This quiz has no questions. Submitting will create an empty attempt.
          </p>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <Card className="lg:sticky lg:top-6 lg:self-start">
            <h2 className="ui-section-title">Questions</h2>
            <p className="mt-1 text-xs text-muted-strong">
              Select a question to jump to it.
            </p>
            <div
              role="group"
              aria-label="Question navigation"
              className="mt-3 flex gap-2 overflow-x-auto rounded-lg pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
            >
              {questions.map((question, index) => (
                <button
                  key={question.id}
                  type="button"
                  aria-label={`Question ${index + 1}, ${
                    isAnswered(question, answers[question.id]) ? 'Answered' : 'Unanswered'
                  }`}
                  aria-current={index === currentIndex ? 'step' : undefined}
                  onClick={() => setCurrentIndex(index)}
                  className={`flex min-w-[9rem] shrink-0 items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors duration-200 lg:w-full lg:min-w-0 ${
                    index === currentIndex
                      ? 'border-nav-active-border bg-primary-soft text-nav-active-text'
                      : 'border-transparent bg-transparent text-ink hover:bg-nav-hover'
                  }`}
                >
                  <span>Question {index + 1}</span>
                  <span className="text-xs">
                    {isAnswered(question, answers[question.id]) ? 'Answered' : 'Unanswered'}
                  </span>
                </button>
              ))}
            </div>
          </Card>

          <div className="min-w-0 space-y-4">
            <QuizQuestion
              question={currentQuestion}
              index={currentIndex}
              total={questions.length}
              answer={answers[currentQuestion.id]}
              onChange={(next) => handleAnswerChange(currentQuestion, next)}
            />
            <div className="flex flex-wrap gap-3">
              <Button
                variant="secondary"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                disabled={currentIndex >= questions.length - 1}
                onClick={() =>
                  setCurrentIndex((index) => Math.min(questions.length - 1, index + 1))
                }
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}

      {submitError ? (
        <ErrorState
          title="Unable to submit quiz"
          message={submitError}
          action={
            submit.isPending ? undefined : (
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => runSubmit('retry')}>Retry submission</Button>
                {finalizedElsewhere ? (
                  <ActionLink
                    to={`/app/student/quizzes/${quiz.id}/attempts/${attempt.id}/results`}
                    variant="secondary"
                  >
                    View results
                  </ActionLink>
                ) : null}
              </div>
            )
          }
        />
      ) : null}

      {showSubmitConfirmation ? (
        <div role="alert" className="ui-subtle-panel flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-ink">
              {unansweredCount === 1
                ? '1 question is unanswered'
                : `${unansweredCount} questions are unanswered`}
            </p>
            <p className="mt-1 text-sm text-muted-strong">
              Unanswered questions will be omitted from this attempt. Submitting ends this
              attempt and takes you to the result page.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleSubmitClick} disabled={submit.isPending}>
              Submit anyway
            </Button>
            <Button
              variant="secondary"
              onClick={() => setShowSubmitConfirmation(false)}
              disabled={submit.isPending}
            >
              Keep editing
            </Button>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center">
        <Button onClick={handleSubmitClick} disabled={submit.isPending}>
          {submit.isPending ? 'Submitting...' : 'Submit quiz'}
        </Button>
        <ActionLink
          to={`/app/student/quizzes/${quiz.id}`}
          variant="ghost"
        >
          Back to quiz details
        </ActionLink>
      </div>
    </div>
  )
}

export function QuizTakingPage() {
  const { quizId = '', attemptId = '' } = useParams()
  const quiz = useStudentQuiz(quizId)
  const attempt = useQuizAttempt(attemptId)
  const savedAnswers = useQuizAttemptAnswers(
    attemptId,
    attempt.data?.status === 'in_progress' && attempt.data.quizId === quizId,
  )
  const [resultsPath, setResultsPath] = useState('')
  const handleSubmitted = useCallback(() => {
    setResultsPath(`/app/student/quizzes/${quizId}/attempts/${attemptId}/results`)
  }, [attemptId, quizId])

  useEffect(() => {
    if (!attempt.data) return
    if (attempt.data.status !== 'in_progress' || attempt.data.quizId !== quizId) {
      clearQuizAnswerDraft(attemptId)
      return
    }
    if (savedAnswers.isSuccess && savedAnswers.data.length > 0) {
      clearQuizAnswerDraft(attemptId)
    }
  }, [attempt.data, attemptId, quizId, savedAnswers.data, savedAnswers.isSuccess])

  const checkingSavedAnswers =
    attempt.data?.status === 'in_progress' && savedAnswers.isPending

  if (resultsPath) return <Navigate to={resultsPath} replace />

  if (quiz.isPending || attempt.isPending || checkingSavedAnswers) {
    return <LoadingCards columns={1} label="Loading quiz attempt" />
  }

  if (quiz.isError || attempt.isError) {
    const error = quiz.error ?? attempt.error
    return (
      <div>
        <PageHeading title="Quiz unavailable" />
        <ErrorState
          title={
            isApiError(error) && error.status === 403
              ? 'Quiz access denied'
              : 'Unable to load quiz attempt'
          }
          message={isApiError(error) ? error.message : 'Please try again.'}
          action={
            <Button
              onClick={() => {
                if (quiz.isError) void quiz.refetch()
                if (attempt.isError) void attempt.refetch()
              }}
            >
              Retry
            </Button>
          }
        />
      </div>
    )
  }

  if (!quiz.data || !attempt.data) return null

  if (attempt.data.quizId !== quizId) {
    return (
      <div>
        <PageHeading title="Invalid attempt" />
        <ErrorState
          title="Attempt does not belong to this quiz"
          message="Open the quiz again to start a new attempt."
          action={
            <ActionLink to={`/app/student/quizzes/${quizId}`} variant="secondary">
              Back to quiz
            </ActionLink>
          }
        />
      </div>
    )
  }

  if (attempt.data.status !== 'in_progress') {
    return (
      <Navigate
        to={`/app/student/quizzes/${quizId}/attempts/${attemptId}/results`}
        replace
      />
    )
  }

  return (
    <QuizTakingContent
      quiz={quiz.data}
      attempt={attempt.data}
      serverAnswers={savedAnswers.data ?? []}
      canRestoreDraft={savedAnswers.isSuccess && savedAnswers.data.length === 0}
      canPersistDraft={savedAnswers.isSuccess}
      onSubmitted={handleSubmitted}
    />
  )
}

export function QuizTakingRoute() {
  const { attemptId = '' } = useParams()
  return <QuizTakingPage key={attemptId} />
}
