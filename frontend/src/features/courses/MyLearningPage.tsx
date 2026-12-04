import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { getCurrentLearningLevel } from '@/features/courses/types'
import {
  getEnrolledCourseSummary,
  type EnrolledCourseSummaryResult,
} from '@/features/enrollment/enrollmentApi'
import { EnrolledCourseCard } from '@/features/enrollment/components/EnrolledCourseCard'
import { useMyLearning } from '@/features/enrollment/hooks'
import type { Enrollment } from '@/features/enrollment/types'
import { isApiError } from '@/lib/api/error'
import { queryKeys } from '@/lib/query/queryKeys'

export function MyLearningPage() {
  const queryClient = useQueryClient()
  const { data: summaries = [], isPending, isError, error, refetch } = useMyLearning()
  const [retryingIds, setRetryingIds] = useState<string[]>([])
  const [retryError, setRetryError] = useState('')

  async function handleRetry(enrollment: Enrollment) {
    if (retryingIds.includes(enrollment.id)) return
    setRetryError('')
    setRetryingIds((current) => [...current, enrollment.id])

    try {
      const summary = await getEnrolledCourseSummary(enrollment)
      queryClient.setQueryData<EnrolledCourseSummaryResult[]>(
        queryKeys.enrollments.learning(),
        (current = []) =>
          current.map((item) =>
            item.enrollment.id === enrollment.id ? summary : item,
          ),
      )
    } catch (caught) {
      setRetryError(
        isApiError(caught)
          ? caught.message
          : 'Unable to refresh this course right now. Please try again.',
      )
    } finally {
      setRetryingIds((current) =>
        current.filter((id) => id !== enrollment.id),
      )
    }
  }

  const courses = summaries.map((summary) => summary.course)
  const level = getCurrentLearningLevel(courses)
  const completedCourses = summaries.filter(
    (summary) => summary.progress?.isCompleted,
  ).length
  const inProgressCourses = summaries.filter(
    (summary) => summary.progress && !summary.progress.isCompleted,
  ).length
  const completedLessons = summaries.reduce(
    (total, summary) => total + (summary.progress?.completedLessons ?? 0),
    0,
  )

  return (
    <div className="space-y-6">
      <PageHeading
        title="My Learning"
        description="Your enrolled English courses and the progress recorded by the platform."
        actions={
          <ActionLink to="/app/student/catalog" variant="secondary">
            Find a course
          </ActionLink>
        }
      />

      {retryError ? (
        <div role="alert" className="ui-error-banner">{retryError}</div>
      ) : null}

      {isPending ? <LoadingCards label="Loading enrolled courses" /> : null}

      {isError ? (
        <ErrorState
          title="Unable to load your learning"
          message={isApiError(error) ? error.message : 'Please try again.'}
          action={<Button onClick={() => void refetch()}>Retry</Button>}
        />
      ) : null}

      {!isPending && !isError ? (
        summaries.length === 0 ? (
          <EmptyState
            title="No enrolled courses yet"
            message="Enroll in a course from the catalog to start learning."
            action={
              <ActionLink to="/app/student/catalog" variant="secondary">
                Browse courses
              </ActionLink>
            }
          />
        ) : (
          <div className="space-y-6">
            <Card className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div>
                <p className="ui-metric-label">Enrolled courses</p>
                <p className="ui-metric-value">{summaries.length}</p>
              </div>
              <div>
                <p className="ui-metric-label">In progress</p>
                <p className="ui-metric-value">{inProgressCourses}</p>
              </div>
              <div>
                <p className="ui-metric-label">Courses completed</p>
                <p className="ui-metric-value">{completedCourses}</p>
              </div>
              <div>
                <p className="ui-metric-label">Lessons completed</p>
                <p className="ui-metric-value">{completedLessons}</p>
              </div>
              {level ? (
                <p className="ui-hint sm:col-span-2 xl:col-span-4">
                  Current learning level: {level}
                </p>
              ) : null}
            </Card>
            <div className="ui-card-grid">
              {summaries.map((summary) => (
                <EnrolledCourseCard
                  key={summary.enrollment.id}
                  summary={summary}
                  isRetrying={retryingIds.includes(summary.enrollment.id)}
                  onRetry={() => void handleRetry(summary.enrollment)}
                />
              ))}
            </div>
          </div>
        )
      ) : null}
    </div>
  )
}
