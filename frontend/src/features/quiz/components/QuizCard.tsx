import type { ReactNode } from 'react'

import { ActionLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import type { QuizSummary } from '@/features/quiz/types'

interface QuizCardProps {
  quiz: QuizSummary
  to?: string
  footer?: ReactNode
}

export function QuizCard({ quiz, to, footer }: QuizCardProps) {
  const description = quiz.description?.trim()
    ? quiz.description
    : 'No description provided.'

  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="flex flex-1 flex-col">
        <h3 className="text-lg font-semibold tracking-tight text-ink">{quiz.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-strong">{description}</p>
      </div>
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-canvas p-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-strong">
            Attempts
          </dt>
          <dd className="mt-1 font-semibold text-ink">
            Up to {quiz.maxAttempts} {quiz.maxAttempts === 1 ? 'attempt' : 'attempts'}
          </dd>
        </div>
        <div className="rounded-lg border border-border bg-canvas p-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-strong">
            Time limit
          </dt>
          <dd className="mt-1 font-semibold text-ink">
            {quiz.timeLimitMinutes !== null
              ? `${quiz.timeLimitMinutes} minute${quiz.timeLimitMinutes === 1 ? '' : 's'}`
              : 'No time limit'}
          </dd>
        </div>
      </dl>
      <p className="ui-hint">
        Question count and types are shown before you start.
      </p>
      <ActionLink to={to ?? `/app/student/quizzes/${quiz.id}`} className="w-fit">
        Review &amp; start quiz
      </ActionLink>
      {footer ? <div className="border-t border-border pt-4">{footer}</div> : null}
    </Card>
  )
}
