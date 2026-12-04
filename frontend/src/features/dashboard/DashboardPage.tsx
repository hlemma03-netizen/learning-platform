import { useMemo } from 'react'
import { useQueries } from '@tanstack/react-query'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { useAuth } from '@/features/auth/session'
import { getCurrentLearningLevel } from '@/features/courses/types'
import { type EnrolledCourseSummaryResult } from '@/features/enrollment/enrollmentApi'
import { EnrolledCourseCard } from '@/features/enrollment/components/EnrolledCourseCard'
import { useMyLearning } from '@/features/enrollment/hooks'
import { getCourseMeta } from '@/features/courses/englishCourseMeta'
import { useStudentCourseLessons } from '@/features/lessons/hooks'
import { getLessonProgress } from '@/features/progress/progressApi'
import { useMyQuizAttempts } from '@/features/quiz/hooks'
import type { QuizAttempt } from '@/features/quiz/types'
import { TeacherDashboardPage } from '@/features/teacher/TeacherDashboardPage'
import { isApiError } from '@/lib/api/error'
import { queryKeys } from '@/lib/query/queryKeys'

function formatAttemptDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toISOString().slice(0, 10)
}

function getAttemptHref(attempt: QuizAttempt) {
  const base = `/app/student/quizzes/${attempt.quizId}/attempts/${attempt.id}`
  return attempt.status === 'submitted' ? `${base}/results` : base
}

function DashboardCourseFocus({ summary }: { summary: EnrolledCourseSummaryResult }) {
  const course = summary.course
  const lessonsQuery = useStudentCourseLessons(course?.id, Boolean(course))
  const lessons = useMemo(
    () => [...(lessonsQuery.data ?? [])].sort((a, b) => a.order - b.order).slice(0, 5),
    [lessonsQuery.data],
  )
  const lessonProgressQueries = useQueries({
    queries: lessons.map((lesson) => ({
      queryKey: queryKeys.progress.lesson(lesson.id),
      queryFn: () => getLessonProgress(lesson.id),
    })),
  })
  const nextLessonIndex = lessonProgressQueries.findIndex(
    (progress) => progress.isSuccess && progress.data?.isCompleted !== true,
  )
  const nextLesson = nextLessonIndex >= 0 ? lessons[nextLessonIndex] : undefined

  if (!course) return null

  const meta = getCourseMeta(course)

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="ui-metric-label">Next lesson</p>
          <h2 className="ui-section-title mt-1">Keep going with {course.title}</h2>
          <p className="ui-hint">
            {meta.category} · {meta.level}
          </p>
        </div>
        <ActionLink to={`/app/student/courses/${course.id}`} variant="secondary">
          Course details
        </ActionLink>
      </div>
      {nextLesson ? (
        <div className="ui-subtle-panel flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-ink">{nextLesson.title}</p>
            <p className="ui-hint">Lesson {nextLesson.order}</p>
          </div>
          <ActionLink
            to={`/app/student/courses/${course.id}/lessons/${nextLesson.id}`}
          >
            Open lesson
          </ActionLink>
        </div>
      ) : lessonsQuery.isError ? (
        <p className="ui-hint">Next lesson unavailable.</p>
      ) : lessonsQuery.isSuccess && lessons.length === 0 ? (
        <p className="ui-hint">No lessons published yet.</p>
      ) : (
        <p className="ui-hint">Loading next lesson...</p>
      )}
      <div className="flex flex-wrap gap-2">
        <ActionLink
          to={`/app/student/courses/${course.id}/quizzes`}
          variant="secondary"
        >
          Course quizzes
        </ActionLink>
        <ActionLink to="/app/student/my-learning" variant="ghost">
          View progress
        </ActionLink>
      </div>
    </Card>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const isStudent = user?.role === 'student'
  const learning = useMyLearning(isStudent)
  const quizAttempts = useMyQuizAttempts(isStudent)
  const recentAttempts = useMemo(
    () =>
      [...(quizAttempts.data ?? [])]
        .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
        .slice(0, 3),
    [quizAttempts.data],
  )

  if (user?.role === 'teacher') {
    return <TeacherDashboardPage />
  }

  if (!isStudent) {
    return (
      <div>
        <PageHeading
          title="Dashboard"
          description={`Welcome back${user ? `, ${user.firstName}` : ''}.`}
        />
        <Card>
          <h2 className="text-base font-semibold text-ink">Account</h2>
          <p className="mt-2 text-sm text-muted-strong">Role: {user?.role ?? 'User'}</p>
          <p className="mt-1 text-sm text-muted-strong">{user?.email}</p>
          <p className="mt-3 text-sm text-muted-strong">
            Use the navigation to access your role-specific workspace.
          </p>
        </Card>
      </div>
    )
  }

  const summaries = learning.data ?? []
  const level = getCurrentLearningLevel(summaries.map((summary) => summary.course))
  const progressCount = summaries.filter((summary) => summary.progress).length
  const completedCourses = summaries.filter(
    (summary) => summary.progress?.isCompleted,
  ).length
  const completedLessons = summaries.reduce(
    (total, summary) => total + (summary.progress?.completedLessons ?? 0),
    0,
  )
  const activeSummary =
    summaries.find(
      (summary) => summary.course && summary.progress && !summary.progress.isCompleted,
    ) ?? summaries.find((summary) => summary.course) ?? null

  return (
    <div className="space-y-6">
      <PageHeading
        title="Dashboard"
        description={`Welcome back, ${user?.firstName ?? 'student'}. ${
          level ? `You are working at ${level} level.` : 'Continue where you left off.'
        }`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {level ? <span className="ui-badge-info">Current level: {level}</span> : null}
            <ActionLink to="/app/student/catalog" variant="secondary">
              Browse courses
            </ActionLink>
          </div>
        }
      />

      {learning.isPending ? <LoadingCards label="Loading dashboard" /> : null}

      {learning.isError ? (
        <ErrorState
          title="Unable to load your dashboard"
          message={isApiError(learning.error) ? learning.error.message : 'Please try again.'}
          action={<Button onClick={() => void learning.refetch()}>Retry</Button>}
        />
      ) : null}

      {!learning.isPending && !learning.isError ? (
        summaries.length === 0 ? (
          <EmptyState
            title="Start your first course"
            message="You are not enrolled in any courses yet. Browse the catalog to get started."
            action={
              <ActionLink to="/app/student/catalog" variant="secondary">
                Browse courses
              </ActionLink>
            }
          />
        ) : (
          <div className="space-y-6">
            <Card className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="ui-metric-label">Enrolled courses</p>
                <p className="ui-metric-value">{summaries.length}</p>
              </div>
              <div>
                <p className="ui-metric-label">Lessons completed</p>
                <p className="ui-metric-value">
                  {progressCount > 0 ? completedLessons : '—'}
                </p>
              </div>
              <div>
                <p className="ui-metric-label">Courses completed</p>
                <p className="ui-metric-value">
                  {progressCount > 0 ? completedCourses : '—'}
                </p>
              </div>
              {progressCount > 0 ? (
                <p className="ui-hint sm:col-span-3">
                  Counts use the progress recorded for your enrolled courses.
                </p>
              ) : null}
            </Card>

            {activeSummary ? <DashboardCourseFocus summary={activeSummary} /> : null}

            <div>
              <div className="mb-3 flex items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-ink">Continue learning</h2>
                <ActionLink
                  to="/app/student/my-learning"
                  variant="ghost"
                  className="text-sm"
                >
                  View all courses
                </ActionLink>
              </div>
              <div className="ui-card-grid">
                {summaries.slice(0, 3).map((summary) => (
                  <EnrolledCourseCard key={summary.enrollment.id} summary={summary} />
                ))}
              </div>
            </div>

            {quizAttempts.isSuccess ? (
              <section className="space-y-3">
                <h2 className="ui-section-title">Recent quiz activity</h2>
                <Card className="divide-y divide-muted-blue">
                  {recentAttempts.length === 0 ? (
                    <p className="text-sm text-muted-strong">No quiz activity yet.</p>
                  ) : (
                    recentAttempts.map((attempt) => (
                      <div
                        key={attempt.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
                      >
                        <div>
                          <p className="text-sm font-medium text-ink">
                            Quiz attempt · {formatAttemptDate(attempt.startedAt)}
                          </p>
                          <p className="ui-hint">
                            {attempt.status === 'submitted'
                              ? `Submitted${attempt.score === null ? '' : ` · Score ${attempt.score}`}`
                              : 'In progress'}
                          </p>
                        </div>
                        <ActionLink to={getAttemptHref(attempt)} variant="ghost">
                          View attempt
                        </ActionLink>
                      </div>
                    ))
                  )}
                </Card>
              </section>
            ) : null}
          </div>
        )
      ) : null}
    </div>
  )
}
