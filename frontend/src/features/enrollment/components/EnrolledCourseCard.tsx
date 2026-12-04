import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { getCourseMeta } from '@/features/courses/englishCourseMeta'
import type { EnrolledCourseSummary } from '@/features/enrollment/types'

interface EnrolledCourseCardProps {
  summary: EnrolledCourseSummary & { error?: string | null }
  onRetry?: () => void
  isRetrying?: boolean
}

export function EnrolledCourseCard({
  summary,
  onRetry,
  isRetrying = false,
}: EnrolledCourseCardProps) {
  const { course, progress, error } = summary

  const errorBlock = error ? (
    <div role="alert" className="ui-error-banner">
      <p>{error}</p>
      {onRetry ? (
        <Button
          className="mt-2"
          variant="secondary"
          onClick={onRetry}
          disabled={isRetrying}
        >
          {isRetrying ? 'Retrying...' : 'Retry'}
        </Button>
      ) : null}
    </div>
  ) : null

  if (!course) {
    return (
      <Card className="flex h-full flex-col gap-4">
        <h3 className="text-lg font-semibold tracking-tight text-ink">Course unavailable</h3>
        <p className="flex-1 text-sm leading-relaxed text-muted-strong">
          This enrollment refers to a course that is not currently available.
        </p>
        {errorBlock}
      </Card>
    )
  }

  const meta = getCourseMeta(course)

  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <span className="ui-badge-info">{meta.category}</span>
        <span className="ui-badge">{meta.level}</span>
        {meta.duration ? <span className="ui-badge">{meta.duration}</span> : null}
        <span className="ui-badge-strong">Enrolled</span>
      </div>
      <div className="flex flex-1 flex-col">
        <h3 className="text-lg font-semibold tracking-tight text-ink">{course.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-strong">
          {meta.summary}
        </p>
      </div>
      {progress ? (
        <div>
          <ProgressBar
            value={progress.completionPercentage}
            label={`${course.title} progress`}
          />
          <p className="ui-hint">
            Completed {progress.completedLessons} of {progress.totalLessons} lessons
          </p>
        </div>
      ) : (
        <p className="ui-badge w-fit">Progress unavailable.</p>
      )}
      {errorBlock}
      <ActionLink
        to={`/app/student/courses/${course.id}`}
        className="w-fit"
      >
        Continue learning
      </ActionLink>
    </Card>
  )
}
