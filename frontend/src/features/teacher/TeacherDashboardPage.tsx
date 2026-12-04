import { Link } from 'react-router'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { teacherErrorMessage } from '@/features/teacher/teacherUtils'
import { useTeacherCourses } from '@/features/teacher/hooks'

export function TeacherDashboardPage() {
  const courses = useTeacherCourses()

  const published = (courses.data ?? []).filter((course) => course.isPublished).length
  const drafts = (courses.data ?? []).length - published

  return (
    <div className="space-y-6">
      <PageHeading
        title="Teacher Dashboard"
        description="Build your English courses, manage lessons and quizzes, and review learner attempts."
        actions={
          <ActionLink to="/app/teacher/courses" variant="secondary">
            Manage courses
          </ActionLink>
        }
      />

      {courses.isPending ? <LoadingCards label="Loading teacher dashboard" /> : null}

      {courses.isError ? (
        <ErrorState
          title="Unable to load your courses"
          message={teacherErrorMessage(courses.error, 'Please try again.')}
          action={<Button onClick={() => void courses.refetch()}>Retry</Button>}
        />
      ) : null}

      {!courses.isPending && !courses.isError ? (
        courses.data.length === 0 ? (
          <EmptyState
            title="No courses yet"
            message="Create a course to begin building lessons and quizzes."
            action={
              <ActionLink to="/app/teacher/courses" variant="secondary">
                Go to My Courses
              </ActionLink>
            }
          />
        ) : (
          <div className="space-y-6">
            <div className="ui-card-grid">
              <div className="ui-metric">
                <p className="ui-metric-label">Total courses</p>
                <p className="ui-metric-value">{courses.data.length}</p>
              </div>
              <div className="ui-metric">
                <p className="ui-metric-label">Published</p>
                <p className="ui-metric-value">{published}</p>
              </div>
              <div className="ui-metric">
                <p className="ui-metric-label">Drafts</p>
                <p className="ui-metric-value">{drafts}</p>
              </div>
            </div>
            <Card>
              <h2 className="ui-section-title">Teaching workspace</h2>
              <p className="ui-hint mt-1">
                Open a course to manage its curriculum, assessments, and results.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {courses.data[0] ? (
                  <>
                    <ActionLink
                      to={`/app/teacher/courses/${courses.data[0].id}`}
                      variant="secondary"
                    >
                      Edit course
                    </ActionLink>
                    <ActionLink
                      to={`/app/teacher/courses/${courses.data[0].id}`}
                      variant="ghost"
                    >
                      Manage lessons
                    </ActionLink>
                    <ActionLink
                      to={`/app/teacher/courses/${courses.data[0].id}`}
                      variant="ghost"
                    >
                      Manage quizzes
                    </ActionLink>
                  </>
                ) : null}
                <ActionLink to="/app/teacher/courses" variant="ghost">
                  Create course
                </ActionLink>
              </div>
            </Card>

            <Card>
              <h2 className="ui-section-title">Your courses</h2>
              <ul className="mt-4 divide-y divide-border">
                {courses.data.slice(0, 5).map((course) => (
                  <li
                    key={course.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-4"
                  >
                    <Link
                      to={`/app/teacher/courses/${course.id}`}
                      className="ui-link text-sm"
                    >
                      {course.title}
                    </Link>
                    <span className={course.isPublished ? 'ui-badge-strong' : 'ui-badge'}>
                      {course.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )
      ) : null}
    </div>
  )
}
