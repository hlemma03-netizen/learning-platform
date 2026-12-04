import { useState } from 'react'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { ConfirmDialog } from '@/features/teacher/components/ConfirmDialog'
import { TeacherCourseForm } from '@/features/teacher/components/TeacherCourseForm'
import {
  useCreateCourse,
  useDeleteCourse,
  useTeacherCourses,
  useUpdateCourse,
} from '@/features/teacher/hooks'
import type { CourseCreatePayload, TeacherCourse } from '@/features/teacher/types'
import { teacherErrorMessage } from '@/features/teacher/teacherUtils'

export function TeacherCoursesPage() {
  const courses = useTeacherCourses()
  const createCourse = useCreateCourse()
  const updateCourse = useUpdateCourse()
  const deleteCourse = useDeleteCourse()
  const [isCreating, setIsCreating] = useState(false)
  const [editingCourse, setEditingCourse] = useState<TeacherCourse | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<TeacherCourse | null>(null)
  const [pageError, setPageError] = useState('')

  async function handleCreate(payload: CourseCreatePayload) {
    await createCourse.mutateAsync(payload)
    setIsCreating(false)
  }

  async function handleUpdate(course: TeacherCourse, payload: CourseCreatePayload) {
    await updateCourse.mutateAsync({ courseId: course.id, payload })
    setEditingCourse(null)
  }

  async function handlePublishToggle(course: TeacherCourse) {
    if (updateCourse.isPending) return
    setPageError('')
    try {
      await updateCourse.mutateAsync({
        courseId: course.id,
        payload: { isPublished: !course.isPublished },
      })
    } catch (error) {
      setPageError(teacherErrorMessage(error, 'Unable to update the course.'))
    }
  }

  async function handleDelete() {
    if (!deleteTarget || deleteCourse.isPending) return
    setPageError('')
    try {
      await deleteCourse.mutateAsync(deleteTarget.id)
      setDeleteTarget(null)
    } catch (error) {
      setPageError(teacherErrorMessage(error, 'Unable to delete the course.'))
    }
  }

  const list = courses.data ?? []

  return (
    <div className="space-y-6">
      <PageHeading
        title="My Courses"
        description="Create, publish, and manage your courses."
        actions={
          <Button onClick={() => setIsCreating(true)} disabled={isCreating}>
            New course
          </Button>
        }
      />

      {pageError ? <ErrorState message={pageError} /> : null}

      {isCreating ? (
        <TeacherCourseForm
          key="create"
          isSaving={createCourse.isPending}
          onSave={handleCreate}
          onCancel={() => setIsCreating(false)}
        />
      ) : null}

      {courses.isPending ? <LoadingCards label="Loading courses" /> : null}

      {courses.isError ? (
        <ErrorState
          title="Unable to load courses"
          message={teacherErrorMessage(courses.error, 'Please try again.')}
          action={<Button onClick={() => void courses.refetch()}>Retry</Button>}
        />
      ) : null}

      {!courses.isPending && !courses.isError && list.length === 0 && !isCreating ? (
        <EmptyState
          title="No courses yet"
          message="Create your first course to start adding lessons and quizzes."
          action={<Button onClick={() => setIsCreating(true)}>Create course</Button>}
        />
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((course) => (
          <Card key={course.id} className="flex flex-col">
            {editingCourse?.id === course.id ? (
              <TeacherCourseForm
                key={course.id}
                course={course}
                isSaving={updateCourse.isPending}
                onSave={(payload) => handleUpdate(course, payload)}
                onCancel={() => setEditingCourse(null)}
              />
            ) : (
              <div className="flex flex-1 flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-ink">
                      {course.title}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted-strong">
                      {course.description || 'No description'}
                    </p>
                  </div>
                  <span
                    className={
                      course.isPublished ? 'ui-badge-strong' : 'ui-badge'
                    }
                  >
                    {course.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                  <ActionLink
                    to={`/app/teacher/courses/${course.id}`}
                    variant="primary"
                  >
                    Manage
                  </ActionLink>
                  <Button
                    variant="secondary"
                    onClick={() => setEditingCourse(course)}
                    disabled={updateCourse.isPending}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => void handlePublishToggle(course)}
                    disabled={updateCourse.isPending}
                  >
                    {course.isPublished ? 'Unpublish' : 'Publish'}
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => setDeleteTarget(course)}
                    disabled={deleteCourse.isPending}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>

      {deleteTarget ? (
        <ConfirmDialog
          title="Delete course"
          message={`Delete "${deleteTarget.title}" and its content? This cannot be undone.`}
          busy={deleteCourse.isPending}
          onConfirm={() => void handleDelete()}
          onCancel={() => setDeleteTarget(null)}
        />
      ) : null}
    </div>
  )
}
