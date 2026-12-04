import { useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import {
  adminBadgeClasses,
  adminErrorMessage,
  formatAdminDateTime,
  shortAdminId,
  type AdminBadgeTone,
} from '@/features/admin/adminUtils'
import {
  useAdminAttemptAnswers,
  useAdminQuizAttempts,
  useAdminSubmissions,
} from '@/features/admin/hooks'

function attemptBadgeTone(status: string): AdminBadgeTone {
  if (status === 'submitted' || status === 'graded') return 'success'
  if (status === 'in_progress') return 'warning'
  return 'neutral'
}

export function AdminActivityPage() {
  const submissions = useAdminSubmissions()
  const attempts = useAdminQuizAttempts()
  const [selectedAttemptId, setSelectedAttemptId] = useState('')
  const answers = useAdminAttemptAnswers(selectedAttemptId, Boolean(selectedAttemptId))

  const submissionList = submissions.data ?? []
  const attemptList = attempts.data ?? []

  return (
    <div className="space-y-6">
      <PageHeading
        title="Activity"
        description="Review recent submissions and quiz activity."
      />

      <Card>
        <h2 className="ui-section-title">Assignment submissions</h2>
        {submissions.isPending ? <LoadingCards label="Loading submissions" count={2} /> : null}
        {submissions.isError ? (
          <ErrorState
            title="Unable to load submissions"
            message={adminErrorMessage(submissions.error, 'Please try again.')}
            action={<Button onClick={() => void submissions.refetch()}>Retry</Button>}
          />
        ) : null}
        {!submissions.isPending && !submissions.isError && submissionList.length === 0 ? (
          <EmptyState title="No submissions" message="Submissions will appear here once students submit work." />
        ) : null}
        {submissionList.length > 0 ? (
          <div
            className="ui-table-scroll mt-4 max-h-96"
            role="region"
            aria-label="Assignment submissions"
            tabIndex={0}
          >
            <table className="ui-table">
              <caption className="sr-only">Assignment submissions table</caption>
              <thead>
                <tr>
                  <th scope="col" className="ui-table-th">Assignment</th>
                  <th scope="col" className="ui-table-th">Student</th>
                  <th scope="col" className="ui-table-th">Submitted</th>
                  <th scope="col" className="ui-table-th">Score</th>
                </tr>
              </thead>
              <tbody>
                {submissionList.map((submission) => (
                  <tr key={submission.id}>
                    <td className="ui-table-td">
                      <p
                        className="font-mono text-xs text-ink"
                        title={submission.assignmentId}
                      >
                        {shortAdminId(submission.assignmentId)}
                      </p>
                      <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-strong">
                        {submission.content}
                      </p>
                    </td>
                    <td className="ui-table-td">
                      <span
                        className="font-mono text-xs text-ink"
                        title={submission.studentId}
                      >
                        {shortAdminId(submission.studentId)}
                      </span>
                    </td>
                    <td className="ui-table-td whitespace-nowrap text-xs">
                      {formatAdminDateTime(submission.submittedAt)}
                    </td>
                    <td className="ui-table-td">
                      <span className={adminBadgeClasses(submission.score === null ? 'warning' : 'success')}>
                        {submission.score ?? 'Not graded'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="ui-section-title">Quiz attempts</h2>
          {attempts.isPending ? <LoadingCards label="Loading quiz attempts" count={2} /> : null}
          {attempts.isError ? (
            <ErrorState
              title="Unable to load quiz attempts"
              message={adminErrorMessage(attempts.error, 'Please try again.')}
              action={<Button onClick={() => void attempts.refetch()}>Retry</Button>}
            />
          ) : null}
          {!attempts.isPending && !attempts.isError && attemptList.length === 0 ? (
            <EmptyState title="No quiz attempts" message="Quiz attempts will appear here once students start a quiz." />
          ) : null}
          {attemptList.length > 0 ? (
            <div
              className="ui-table-scroll mt-4 max-h-96"
              role="region"
              aria-label="Quiz attempts"
              tabIndex={0}
            >
              <table className="ui-table">
                <caption className="sr-only">Quiz attempts table</caption>
                <thead>
                  <tr>
                    <th scope="col" className="ui-table-th">Quiz</th>
                    <th scope="col" className="ui-table-th">Student</th>
                    <th scope="col" className="ui-table-th">Status</th>
                    <th scope="col" className="ui-table-th"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {attemptList.map((attempt) => (
                    <tr key={attempt.id}>
                      <td className="ui-table-td">
                        <span
                          className="font-mono text-xs text-ink"
                          title={attempt.quizId}
                        >
                          {shortAdminId(attempt.quizId)}
                        </span>
                      </td>
                      <td className="ui-table-td">
                        <span
                          className="font-mono text-xs text-ink"
                          title={attempt.studentId}
                        >
                          {shortAdminId(attempt.studentId)}
                        </span>
                      </td>
                      <td className="ui-table-td">
                        <span className={`${adminBadgeClasses(attemptBadgeTone(attempt.status))} capitalize`}>
                          {attempt.status.replace('-', ' ')}
                        </span>
                        <span className="mt-1 block text-xs text-muted-strong">
                          {attempt.score === null ? 'No score' : `Score: ${attempt.score}`}
                        </span>
                      </td>
                      <td className="ui-table-td text-right">
                        <Button
                          variant="secondary"
                          onClick={() => setSelectedAttemptId(attempt.id)}
                          disabled={selectedAttemptId === attempt.id}
                        >
                          {selectedAttemptId === attempt.id ? 'Selected' : 'View answers'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </Card>

        <Card>
          <h2 className="ui-section-title">Selected attempt answers</h2>
          {!selectedAttemptId ? (
            <EmptyState
              title="No attempt selected"
              message="Choose an attempt to view its answers."
            />
          ) : null}
          {selectedAttemptId && answers.isPending ? (
            <LoadingCards label="Loading attempt answers" count={2} />
          ) : null}
          {answers.isError ? (
            <ErrorState
              title="Unable to load answers"
              message={adminErrorMessage(answers.error, 'Please try again.')}
              action={<Button onClick={() => void answers.refetch()}>Retry</Button>}
            />
          ) : null}
          {!answers.isPending && !answers.isError && answers.data?.length === 0 ? (
            <EmptyState title="No answers" message="This attempt does not include any answers." />
          ) : null}
          {answers.data && answers.data.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {answers.data.map((answer) => {
                const answerTone: AdminBadgeTone =
                  answer.isCorrect === null
                    ? 'neutral'
                    : answer.isCorrect
                      ? 'success'
                      : 'danger'
                return (
                  <li key={answer.id} className="rounded-lg border border-border bg-canvas p-4 text-sm">
                    <p
                      className="font-mono text-xs text-muted-strong"
                      title={answer.questionId}
                    >
                      Question {shortAdminId(answer.questionId)}
                    </p>
                    <p className="mt-2 break-all text-ink">
                      {answer.answerText || answer.selectedOptionId || 'No answer recorded'}
                    </p>
                    <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-strong">
                      <span className={adminBadgeClasses(answerTone)}>
                        {answer.isCorrect === null
                          ? 'Not graded'
                          : answer.isCorrect
                            ? 'Correct'
                            : 'Incorrect'}
                      </span>
                      <span>{answer.pointsAwarded} points</span>
                    </p>
                  </li>
                )
              })}
            </ul>
          ) : null}
        </Card>
      </div>
    </div>
  )
}
