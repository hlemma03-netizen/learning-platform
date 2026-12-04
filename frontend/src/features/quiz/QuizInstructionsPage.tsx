import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { useStartQuizAttempt, useStudentQuiz } from '@/features/quiz/hooks'
import type { QuestionType } from '@/features/quiz/types'
import { isApiError } from '@/lib/api/error'

const questionTypeLabels: Record<QuestionType, string> = {
  multiple_choice: 'Multiple choice',
  true_false: 'True or false',
  short_answer: 'Short answer',
}

const questionTypeRules: Record<QuestionType, string> = {
  multiple_choice: 'Choose one option for each multiple-choice question.',
  true_false: 'Choose True or False for each true-or-false question.',
  short_answer:
    'Type a written response. Short answers may need teacher grading after submission.',
}

export function QuizInstructionsPage() {
  const { quizId = '' } = useParams()
  const navigate = useNavigate()
  const quiz = useStudentQuiz(quizId)
  const start = useStartQuizAttempt()
  const [startError, setStartError] = useState('')

  if (quiz.isPending) {
    return <LoadingCards columns={1} label="Loading quiz" />
  }

  if (quiz.isError) {
    return (
      <div>
        <PageHeading title="Quiz unavailable" />
        <ErrorState
          title={
            isApiError(quiz.error) && quiz.error.status === 403
              ? 'Quiz access denied'
              : 'Unable to load quiz'
          }
          message={isApiError(quiz.error) ? quiz.error.message : 'Please try again.'}
          action={<Button onClick={() => void quiz.refetch()}>Retry</Button>}
        />
      </div>
    )
  }

  if (!quiz.data) return null

  const questionTypes = Array.from(
    new Set(quiz.data.questions.map((question) => question.questionType)),
  )

  function handleStart() {
    setStartError('')
    start.mutate(quizId, {
      onSuccess: (attempt) => {
        navigate(`/app/student/quizzes/${quizId}/attempts/${attempt.id}`)
      },
      onError: (caught) => {
        setStartError(
          isApiError(caught)
            ? caught.message
            : 'Unable to start the quiz. Please try again.',
        )
      },
    })
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title={quiz.data.title}
        description={quiz.data.description ?? 'Review the details before starting.'}
        actions={
          <ActionLink
            to={`/app/student/quizzes/${quizId}/attempts`}
            variant="secondary"
          >
            Attempt history
          </ActionLink>
        }
      />

      <Card>
        <h2 className="ui-section-title">Before you start</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-strong">
          Starting creates a real attempt that is recorded by the server. The timer starts when
          the attempt starts, not when you open a question.
        </p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-canvas p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-strong">
              Questions
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink">{quiz.data.questions.length}</dd>
          </div>
          <div className="rounded-lg border border-border bg-canvas p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-strong">
              Time limit
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink">
              {quiz.data.timeLimitMinutes !== null
                ? `${quiz.data.timeLimitMinutes} minute${quiz.data.timeLimitMinutes === 1 ? '' : 's'}`
                : 'No time limit provided'}
            </dd>
          </div>
          <div className="rounded-lg border border-border bg-canvas p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-strong">
              Attempts
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink">
              Up to {quiz.data.maxAttempts} attempts
            </dd>
          </div>
        </dl>
      </Card>

      <Card>
        <h2 className="ui-section-title">What happens during the quiz</h2>
        <ol className="mt-3 space-y-2 text-sm leading-relaxed text-muted-strong">
          <li>1. Move between questions and change any answer before you submit.</li>
          <li>
            2. If this quiz has a time limit, the attempt is submitted automatically when the
            timer reaches 00:00.
          </li>
          <li>3. Submitting ends this attempt. You cannot edit it afterward.</li>
          <li>
            4. After submitting, you will see the result page with your score and saved answers.
            From there you can open attempt history, return to the course, or retry only if
            attempts remain.
          </li>
        </ol>
      </Card>

      <Card>
        <h2 className="ui-section-title">Question types and your answers</h2>
        {questionTypes.length === 0 ? (
          <p className="mt-2 text-sm text-muted-strong">
            No question types were provided by the backend.
          </p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-strong">
            {questionTypes.map((type) => (
              <li key={type}>
                <span className="font-medium text-ink">{questionTypeLabels[type]}</span> —{' '}
                {questionTypeRules[type]}
              </li>
            ))}
          </ul>
        )}
        <p className="ui-hint mt-4">
          As you answer, drafts are saved in this browser for this attempt. If the server has
          saved answers, those take priority when you reopen the attempt. Drafts are cleared
          after a successful submission.
        </p>
        <p className="ui-hint">
          The backend provides a score and per-question correctness when available. It does not
          provide written explanations or pass/fail status.
        </p>
      </Card>

      {startError ? (
        <ErrorState title="Unable to start quiz" message={startError} />
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button onClick={handleStart} disabled={start.isPending}>
          {start.isPending ? 'Starting...' : 'Start quiz'}
        </Button>
        <ActionLink
          to={`/app/student/courses/${quiz.data.courseId}/quizzes`}
          variant="secondary"
        >
          Back to course quizzes
        </ActionLink>
      </div>
    </div>
  )
}
