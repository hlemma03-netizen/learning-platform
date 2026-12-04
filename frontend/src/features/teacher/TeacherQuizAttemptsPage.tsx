import { useState } from 'react'
import { useParams } from 'react-router'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { TeacherAttemptReview } from '@/features/teacher/components/TeacherAttemptReview'
import { useTeacherQuiz, useTeacherQuizAttempts } from '@/features/teacher/hooks'
import {
  teacherErrorMessage,
  teacherFormatDate,
  teacherShortId,
} from '@/features/teacher/teacherUtils'

export function TeacherQuizAttemptsPage() {
  const { courseId, quizId } = useParams()
  const quiz = useTeacherQuiz(quizId)
  const attempts = useTeacherQuizAttempts(quizId)
  const [selectedAttemptId, setSelectedAttemptId] = useState<string | null>(null)

  if (!courseId || !quizId) {
    return <ErrorState message="Course or quiz id is missing." />
  }

  if (quiz.isPending || attempts.isPending) {
    return <LoadingCards label="Loading quiz attempts" count={2} />
  }

  const attemptList = attempts.data ?? []
  const selectedAttempt =
    attemptList.find((attempt) => attempt.id === selectedAttemptId) ?? attemptList[0]

  return (
    <div className="space-y-6">
      <PageHeading
        title={`Attempts: ${quiz.data?.title ?? 'Quiz'}`}
        description="Review submitted work and grade short answers."
        actions={
          <ActionLink
            to={`/app/teacher/courses/${courseId}/quizzes/${quizId}`}
            variant="secondary"
          >
            Back to quiz
          </ActionLink>
        }
      />

      {quiz.isError ? (
        <ErrorState
          message={teacherErrorMessage(quiz.error, 'Unable to load the quiz.')}
          action={<Button onClick={() => void quiz.refetch()}>Retry</Button>}
        />
      ) : null}

      {attempts.isError ? (
        <ErrorState
          message={teacherErrorMessage(attempts.error, 'Unable to load attempts.')}
          action={<Button onClick={() => void attempts.refetch()}>Retry</Button>}
        />
      ) : null}

      {!attempts.isPending && !attempts.isError && attemptList.length === 0 ? (
        <EmptyState
          title="No attempts yet"
          message="Student attempts will appear here after students submit this quiz."
        />
      ) : null}

      {selectedAttempt ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          <Card className="lg:sticky lg:top-6 lg:self-start">
            <h2 className="ui-section-title">Student attempts</h2>
            <p className="ui-hint">
              Select an attempt to review answers and grades.
            </p>
            <ul className="mt-4 space-y-2">
              {attemptList.map((attempt, index) => {
                const isSelected = attempt.id === selectedAttempt.id
                return (
                  <li key={attempt.id}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedAttemptId(attempt.id)}
                      className={`w-full rounded-lg border p-4 text-left transition-colors ${
                        isSelected
                          ? 'border-brand-700 bg-brand-50'
                          : 'border-border hover:bg-canvas'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-ink">
                          Attempt {index + 1}
                        </span>
                        <span className="ui-badge">
                          {attempt.status === 'submitted' ? 'Submitted' : 'In progress'}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-muted-strong">
                        Ref: {teacherShortId(attempt.id)}
                      </p>
                      <p className="mt-1 text-xs text-muted-strong">
                        {attempt.score !== null
                          ? `Score: ${attempt.score}`
                          : 'Score not available'}
                      </p>
                      <p className="mt-1 text-xs text-muted-strong">
                        {teacherFormatDate(attempt.submittedAt)}
                      </p>
                    </button>
                  </li>
                )
              })}
            </ul>
          </Card>

          <div className="space-y-4">
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="ui-section-title">Selected attempt</h2>
                  <p className="ui-hint">Ref: {teacherShortId(selectedAttempt.id)}</p>
                </div>
                <span className="ui-badge">
                  {selectedAttempt.status === 'submitted'
                    ? 'Submitted attempt'
                    : 'In progress attempt'}
                </span>
              </div>
              <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm text-muted-strong sm:grid-cols-2">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-strong">
                    Student
                  </dt>
                  <dd className="mt-1">
                    Student: {teacherShortId(selectedAttempt.studentId)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-strong">
                    Started
                  </dt>
                  <dd className="mt-1">
                    Started: {teacherFormatDate(selectedAttempt.startedAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-strong">
                    Submitted at
                  </dt>
                  <dd className="mt-1">
                    Submitted: {teacherFormatDate(selectedAttempt.submittedAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-strong">
                    Score
                  </dt>
                  <dd className="mt-1">
                    Score: {selectedAttempt.score ?? 'Not available'}
                  </dd>
                </div>
              </dl>
            </Card>
            <TeacherAttemptReview quizId={quizId} attempt={selectedAttempt} />
          </div>
        </div>
      ) : null}
    </div>
  )
}
