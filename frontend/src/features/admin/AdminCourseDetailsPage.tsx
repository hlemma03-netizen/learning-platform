import { useState } from 'react'
import { useParams } from 'react-router'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { ConfirmDialog } from '@/features/teacher/components/ConfirmDialog'
import {
  adminBadgeClasses,
  adminErrorMessage,
  shortAdminId,
} from '@/features/admin/adminUtils'
import { useAdminCourses, useUpdateAdminCoursePublish } from '@/features/admin/hooks'
import type { AdminCourse } from '@/features/admin/types'

export function AdminCourseDetailsPage() {
  const { courseId = '' } = useParams()
  const courses = useAdminCourses()
  const updatePublish = useUpdateAdminCoursePublish()
  const [feedback, setFeedback] = useState('')
  const [pageError, setPageError] = useState('')
  const [unpublishTarget, setUnpublishTarget] = useState<AdminCourse | null>(null)

  const course = courses.data?.find((item) => item.id === courseId)

  async function handlePublishChange(target: AdminCourse, isPublished: boolean) {
    if (updatePublish.isPending) return
    setFeedback('')
    setPageError('')
    try {
      await updatePublish.mutateAsync({ courseId: target.id, isPublished })
      setUnpublishTarget(null)
      setFeedback(isPublished ? 'Course published.' : 'Course unpublished.')
    } catch (error) {
      setUnpublishTarget(null)
      setPageError(adminErrorMessage(error, 'Unable to update course publication.'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="Course Details"
        description="Course information at a glance."
        actions={
          <ActionLink variant="secondary" to="/app/admin/courses">
            Back to courses
          </ActionLink>
        }
      />

      {courses.isPending ? <LoadingCards label="Loading course details" /> : null}

      {courses.isError ? (
        <ErrorState
          title="Unable to load course details"
          message={adminErrorMessage(courses.error, 'Please try again.')}
          action={<Button onClick={() => void courses.refetch()}>Retry</Button>}
        />
      ) : null}

      {!courses.isPending && !courses.isError && !course ? (
        <EmptyState
          title="Course not found"
          message="We couldn't find this course."
          action={
            <ActionLink variant="secondary" to="/app/admin/courses">
              Return to course management
            </ActionLink>
          }
        />
      ) : null}

      {course ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="ui-section-title">Course</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-strong">
                  Title
                </dt>
                <dd className="mt-1 font-medium text-ink">{course.title}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-strong">
                  Description
                </dt>
                <dd className="mt-1 text-ink">{course.description || 'No description'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-strong">
                  Course ID
                </dt>
                <dd
                  className="mt-1 font-mono text-xs text-ink"
                  title={course.id}
                >
                  {shortAdminId(course.id)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-strong">
                  Teacher ID
                </dt>
                <dd className="mt-1 break-all font-mono text-xs text-ink">
                  {course.teacherId}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-strong">
                  Status
                </dt>
                <dd className="mt-1">
                  <span className={adminBadgeClasses(course.isPublished ? 'success' : 'neutral')}>
                    {course.isPublished ? 'Published' : 'Draft'}
                  </span>
                </dd>
              </div>
            </dl>
          </Card>

          <Card>
            <h2 className="ui-section-title">Publication</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-strong">
              Manage whether this course is visible to students.
            </p>
            {feedback ? (
              <p role="status" className="ui-success-banner mt-4">
                {feedback}
              </p>
            ) : null}
            {pageError ? <div className="mt-4"><ErrorState message={pageError} /></div> : null}
            <div className="mt-4">
              <Button
                variant={course.isPublished ? 'danger' : 'primary'}
                onClick={() =>
                  course.isPublished
                    ? setUnpublishTarget(course)
                    : void handlePublishChange(course, true)
                }
                disabled={updatePublish.isPending}
              >
                {updatePublish.isPending
                  ? 'Working...'
                  : course.isPublished
                    ? 'Unpublish course'
                    : 'Publish course'}
              </Button>
            </div>
          </Card>
        </div>
      ) : null}

      {unpublishTarget ? (
        <ConfirmDialog
          title="Unpublish course"
          message={`Unpublish "${unpublishTarget.title}"? Students will no longer see it in the catalog.`}
          confirmLabel="Unpublish"
          busy={updatePublish.isPending}
          onConfirm={() => void handlePublishChange(unpublishTarget, false)}
          onCancel={() => setUnpublishTarget(null)}
        />
      ) : null}
    </div>
  )
}
