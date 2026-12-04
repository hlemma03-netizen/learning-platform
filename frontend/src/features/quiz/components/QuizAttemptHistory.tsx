import { ActionLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import type { QuizAttempt } from '@/features/quiz/types'

interface QuizAttemptHistoryProps {
  quizId: string
  attempts: QuizAttempt[]
  maxAttempts?: number
}

export function QuizAttemptHistory({
  quizId,
  attempts,
  maxAttempts,
}: QuizAttemptHistoryProps) {
  if (attempts.length === 0) {
    return (
      <EmptyState
        title="No attempts yet"
        message={
          maxAttempts === undefined
            ? 'Your completed and in-progress attempts for this quiz will appear here.'
            : `Your completed and in-progress attempts will appear here. You can start up to ${maxAttempts} ${maxAttempts === 1 ? 'attempt' : 'attempts'}.`
        }
      />
    )
  }

  const inProgressAttempt = attempts.find(
    (attempt) => attempt.status === 'in_progress',
  )
  const retryAvailability =
    maxAttempts === undefined
      ? 'Retry availability is enforced by the server.'
      : inProgressAttempt
        ? 'Finish your in-progress attempt before starting another.'
        : attempts.length >= maxAttempts
          ? `Maximum attempts reached: ${maxAttempts}. No retry is available.`
          : `Another attempt is available. ${attempts.length} of ${maxAttempts} used.`

  return (
    <div className="space-y-3">
      <Card>
        <p className="text-sm font-medium text-ink">
          Attempts recorded: {attempts.length}
          {maxAttempts === undefined ? '' : ` of ${maxAttempts}`}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-strong">
          {retryAvailability}
        </p>
      </Card>

      {attempts.map((attempt) => (
        <Card key={attempt.id} className="gap-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-ink">
                Started {new Date(attempt.startedAt).toLocaleString()}
              </h3>
              <p className="mt-2 text-sm text-muted-strong">
                Submitted:{' '}
                <span className="font-medium text-ink">
                  {attempt.submittedAt
                    ? new Date(attempt.submittedAt).toLocaleString()
                    : 'Not submitted yet'}
                </span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="ui-badge">
                  Status: {attempt.status === 'submitted' ? 'Submitted' : 'In progress'}
                </span>
                <span className="ui-badge">
                  Score: {attempt.score ?? 'Not scored yet'}
                </span>
                {attempt.status === 'in_progress' ? (
                  <span className="ui-badge">Score is available after submission</span>
                ) : null}
              </div>
            </div>
            <ActionLink
              to={
                attempt.status === 'submitted'
                  ? `/app/student/quizzes/${quizId}/attempts/${attempt.id}/results`
                  : `/app/student/quizzes/${quizId}/attempts/${attempt.id}`
              }
              variant="secondary"
              className="w-fit shrink-0"
            >
              {attempt.status === 'submitted' ? 'View results' : 'Continue attempt'}
            </ActionLink>
          </div>
        </Card>
      ))}
    </div>
  )
}
