import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { ConfirmDialog } from '@/features/teacher/components/ConfirmDialog'
import { TeacherLessonForm } from '@/features/teacher/components/TeacherLessonForm'
import {
  useDeleteLesson,
  useTeacherCourse,
  useTeacherLessons,
  useUpdateLesson,
} from '@/features/teacher/hooks'
import type { LessonCreatePayload } from '@/features/teacher/types'
import { teacherErrorMessage } from '@/features/teacher/teacherUtils'

export function TeacherLessonEditorPage() {
  const { courseId, lessonId } = useParams()
  const navigate = useNavigate()
  const course = useTeacherCourse(courseId)
  const lessons = useTeacherLessons(courseId)
  const updateLesson = useUpdateLesson(courseId ?? '')
  const deleteLesson = useDeleteLesson(courseId ?? '')
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [pageError, setPageError] = useState('')

  if (!courseId || !lessonId) {
    return <ErrorState message="Course or lesson id is missing." />
  }

  const courseIdValue = courseId
  const lessonIdValue = lessonId

  if (course.isPending || lessons.isPending) {
    return <LoadingCards label="Loading lesson editor" count={2} />
  }

  const lesson = lessons.data?.find((item) => item.id === lessonId)

  if (course.isError || lessons.isError || !course.data || !lesson) {
    return (
      <div className="space-y-6">
        <PageHeading title="Lesson editor" />
        <ErrorState
          title="Unable to load this lesson"
          message={
            lessons.isError
              ? teacherErrorMessage(lessons.error, 'Unable to load lessons.')
              : teacherErrorMessage(course.error, 'The lesson may not exist.')
          }
          action={
            <Link
              to={`/app/teacher/courses/${courseId}`}
              className="text-sm font-medium text-ink underline"
            >
              Back to course
            </Link>
          }
        />
      </div>
    )
  }

  async function handleSave(payload: LessonCreatePayload) {
    await updateLesson.mutateAsync({ lessonId: lessonIdValue, payload })
  }

  async function handlePublishToggle() {
    if (updateLesson.isPending) return
    setPageError('')
    try {
      await updateLesson.mutateAsync({
        lessonId: lessonIdValue,
        payload: { isPublished: !lesson!.isPublished },
      })
    } catch (error) {
      setPageError(teacherErrorMessage(error, 'Unable to update the lesson.'))
    }
  }

  async function handleDelete() {
    if (deleteLesson.isPending) return
    setPageError('')
    try {
      await deleteLesson.mutateAsync(lessonIdValue)
      navigate(`/app/teacher/courses/${courseIdValue}`, { replace: true })
    } catch (error) {
      setPageError(teacherErrorMessage(error, 'Unable to delete the lesson.'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title={`Edit lesson: ${lesson.title}`}
        description={course.data.title}
        actions={
          <Link
            to={`/app/teacher/courses/${courseId}`}
            className="text-sm font-medium text-ink underline"
          >
            Back to course
          </Link>
        }
      />

      {pageError ? <ErrorState message={pageError} /> : null}

      <TeacherLessonForm
        key={lesson.id}
        lesson={lesson}
        defaultOrder={lesson.order}
        isSaving={updateLesson.isPending}
        onSave={handleSave}
        onCancel={() => navigate(`/app/teacher/courses/${courseId}`)}
      />

      <Card>
        <h2 className="text-base font-semibold text-ink">Lesson status</h2>
        <p className="mt-2 text-sm text-muted-strong">
          Current status: {lesson.isPublished ? 'Published' : 'Draft'}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={() => void handlePublishToggle()}
            disabled={updateLesson.isPending}
          >
            {lesson.isPublished ? 'Unpublish lesson' : 'Publish lesson'}
          </Button>
          <Button variant="ghost" onClick={() => setIsConfirmingDelete(true)}>
            Delete lesson
          </Button>
        </div>
      </Card>

      {isConfirmingDelete ? (
        <ConfirmDialog
          title="Delete lesson"
          message={`Delete "${lesson.title}"? This cannot be undone.`}
          busy={deleteLesson.isPending}
          onConfirm={() => void handleDelete()}
          onCancel={() => setIsConfirmingDelete(false)}
        />
      ) : null}
    </div>
  )
}
