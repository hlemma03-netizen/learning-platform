import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { QuizResults } from '@/features/quiz/components/QuizResults'
import {
  useMyQuizAttempts,
  useQuizAttempt,
  useQuizAttemptAnswers,
  useStartQuizAttempt,
  useStudentQuiz,
} from '@/features/quiz/hooks'
import { isApiError } from '@/lib/api/error'

export function QuizResultsPage() {
  const { quizId = '', attemptId = '' } = useParams()
  const navigate = useNavigate()
  const quiz = useStudentQuiz(quizId)
  const attempt = useQuizAttempt(attemptId)
  const answers = useQuizAttemptAnswers(
    attemptId,
    attempt.data?.status === 'submitted',
  )
  const attempts = useMyQuizAttempts()
  const start = useStartQuizAttempt()
  const [startError, setStartError] = useState('')

  function handleRetry() {
    setStartError('')
    start.mutate(quizId, {
      onSuccess: (nextAttempt) => {
        navigate(`/app/student/quizzes/${quizId}/attempts/${nextAttempt.id}`)
      },
      onError: (caught) => {
        setStartError(
          isApiError(caught)
            ? caught.message
            : 'Unable to start another attempt. Please try again.',
        )
      },
    })
  }

  const quizAttempts = attempts.data?.filter((item) => item.quizId === quizId) ?? []
  const inProgressAttempt = quizAttempts.find(
    (item) => item.status === 'in_progress',
  )
  const submittedCount = quizAttempts.filter(
    (item) => item.status === 'submitted',
  ).length
  const retryAvailable = !inProgressAttempt && submittedCount < (quiz.data?.maxAttempts ?? 0)

  return (
    <div className="space-y-6">
      <PageHeading
        title={quiz.data ? `${quiz.data.title} result` : 'Quiz result'}
        description="Your submitted score and saved answers are shown below."
        actions={
          quiz.data ? (
            <>
              <ActionLink
                to={`/app/student/quizzes/${quizId}/attempts`}
                variant="secondary"
              >
                Attempt history
              </ActionLink>
              <ActionLink
                to={`/app/student/courses/${quiz.data.courseId}`}
                variant="ghost"
              >
                Back to course
              </ActionLink>
            </>
          ) : undefined
        }
      />

      {quiz.isPending || attempt.isPending ? (
        <LoadingCards columns={1} label="Loading attempt result" />
      ) : null}

      {quiz.isError ? (
        <ErrorState
          title="Unable to load quiz summary"
          message={isApiError(quiz.error) ? quiz.error.message : 'Please try again.'}
          action={<Button onClick={() => void quiz.refetch()}>Retry</Button>}
        />
      ) : null}

      {attempt.isError ? (
        <ErrorState
          title={
            isApiError(attempt.error) && attempt.error.status === 403
              ? 'Quiz access denied'
              : 'Unable to load attempt result'
          }
          message={
            isApiError(attempt.error) ? attempt.error.message : 'Please try again.'
          }
          action={<Button onClick={() => void attempt.refetch()}>Retry</Button>}
        />
      ) : null}

      {attempts.isError ? (
        <ErrorState
          title="Unable to load attempt summary"
          message={
            isApiError(attempts.error) ? attempts.error.message : 'Please try again.'
          }
          action={<Button onClick={() => void attempts.refetch()}>Retry</Button>}
        />
      ) : null}

      {quiz.data && attempt.data ? (
        <>
          {attempt.data.quizId !== quizId ? (
            <ErrorState
              title="Invalid attempt"
              message="Attempt does not belong to this quiz. Open your attempt history to find the correct result."
            />
          ) : attempt.data.status !== 'submitted' ? (
            <ErrorState
              title="Attempt not submitted"
              message="Submit the attempt before viewing results."
              action={
                <ActionLink
                  to={`/app/student/quizzes/${quizId}/attempts/${attemptId}`}
                  variant="secondary"
                >
                  Continue attempt
                </ActionLink>
              }
            />
          ) : (
            <>
              {answers.isPending ? (
                <LoadingCards count={1} columns={1} label="Loading submitted answers" />
              ) : null}

              {answers.isError ? (
                <ErrorState
                  title="Unable to load submitted answers"
                  message={
                    isApiError(answers.error)
                      ? answers.error.message
                      : 'Please try again.'
                  }
                  action={
                    <Button onClick={() => void answers.refetch()}>Retry</Button>
                  }
                />
              ) : null}

              {!answers.isPending && !answers.isError ? (
                <QuizResults
                  quiz={quiz.data}
                  attempt={attempt.data}
                  answers={answers.data}
                />
              ) : null}

              <Card>
                <h2 className="ui-section-title">Next steps</h2>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-strong">
                  <li>1. Review your submitted answers above.</li>
                  <li>2. Open attempt history to compare this attempt with earlier ones.</li>
                  <li>3. Return to the course when you are finished.</li>
                  <li>4. Retry only if attempts remain, as shown below.</li>
                </ul>
              </Card>

              {attempts.isPending ? (
                <p className="ui-hint">Checking remaining attempts...</p>
              ) : null}

              {!attempts.isPending && !attempts.isError ? (
                <Card>
                  <h2 className="ui-section-title">More attempts</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-strong">
                    {inProgressAttempt
                      ? 'You have an unfinished attempt. Continue it before starting another.'
                      : retryAvailable
                        ? `You may start another attempt. Maximum attempts: ${quiz.data.maxAttempts}.`
                        : `Maximum attempts reached: ${quiz.data.maxAttempts}.`}
                  </p>
                  <p className="ui-hint">
                    Attempts recorded for this quiz: {quizAttempts.length} of{' '}
                    {quiz.data.maxAttempts}. The server enforces the attempt limit.
                  </p>
                  {startError ? (
                    <p role="alert" className="ui-error-text mt-2">
                      {startError}
                    </p>
                  ) : null}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {inProgressAttempt ? (
                      <ActionLink
                        to={`/app/student/quizzes/${quizId}/attempts/${inProgressAttempt.id}`}
                        variant="secondary"
                      >
                        Continue attempt
                      </ActionLink>
                    ) : (
                      <Button
                        onClick={handleRetry}
                        disabled={!retryAvailable || start.isPending}
                      >
                        {start.isPending ? 'Starting...' : 'Retry quiz'}
                      </Button>
                    )}
                  </div>
                </Card>
              ) : null}
            </>
          )}
        </>
      ) : null}
    </div>
  )
}
