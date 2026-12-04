import { useParams } from 'react-router'

import { ActionLink, Button } from '@/components/ui/Button'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { QuizAttemptHistory } from '@/features/quiz/components/QuizAttemptHistory'
import { useMyQuizAttempts, useStudentQuiz } from '@/features/quiz/hooks'
import { isApiError } from '@/lib/api/error'

export function QuizAttemptHistoryPage() {
  const { quizId = '' } = useParams()
  const quiz = useStudentQuiz(quizId)
  const attempts = useMyQuizAttempts()

  if (quiz.isPending || attempts.isPending) {
    return <LoadingCards columns={1} label="Loading attempts" />
  }

  if (quiz.isError || attempts.isError) {
    const error = quiz.error ?? attempts.error
    return (
      <div>
        <PageHeading title="Attempt history unavailable" />
        <ErrorState
          title={
            isApiError(error) && error.status === 403
              ? 'Quiz access denied'
              : 'Unable to load attempt history'
          }
          message={isApiError(error) ? error.message : 'Please try again.'}
          action={
            <Button
              onClick={() => {
                if (quiz.isError) void quiz.refetch()
                if (attempts.isError) void attempts.refetch()
              }}
            >
              Retry
            </Button>
          }
        />
      </div>
    )
  }

  if (!quiz.data) return null

  const quizAttempts = attempts.data
    .filter((attempt) => attempt.quizId === quizId)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))

  return (
    <div className="space-y-6">
      <PageHeading
        title={`${quiz.data.title} attempts`}
        description={`Review your attempts for this quiz, including status, score, and submitted time. You can start up to ${quiz.data.maxAttempts} ${quiz.data.maxAttempts === 1 ? 'attempt' : 'attempts'}.`}
        actions={
          <ActionLink to={`/app/student/quizzes/${quizId}`} variant="secondary">
            Back to quiz
          </ActionLink>
        }
      />
      <QuizAttemptHistory
        quizId={quizId}
        attempts={quizAttempts}
        maxAttempts={quiz.data.maxAttempts}
      />
    </div>
  )
}
