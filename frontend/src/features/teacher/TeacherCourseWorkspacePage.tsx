import { useState } from 'react'
import { useParams } from 'react-router'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { ConfirmDialog } from '@/features/teacher/components/ConfirmDialog'
import { TeacherCourseForm } from '@/features/teacher/components/TeacherCourseForm'
import { TeacherLessonForm } from '@/features/teacher/components/TeacherLessonForm'
import { TeacherQuizForm } from '@/features/teacher/components/TeacherQuizForm'
import {
  useCreateLesson,
  useCreateQuiz,
  useDeleteLesson,
  useDeleteQuiz,
  useTeacherCourse,
  useTeacherLessons,
  useTeacherQuizzes,
  useUpdateCourse,
  useUpdateLesson,
  useUpdateQuiz,
} from '@/features/teacher/hooks'
import type {
  CourseCreatePayload,
  LessonCreatePayload,
  QuizCreatePayload,
  TeacherLesson,
  TeacherQuiz,
} from '@/features/teacher/types'
import { teacherErrorMessage } from '@/features/teacher/teacherUtils'

export function TeacherCourseWorkspacePage() {
  const { courseId } = useParams()
  const course = useTeacherCourse(courseId)
  const lessons = useTeacherLessons(courseId)
  const quizzes = useTeacherQuizzes(courseId)
  const createLesson = useCreateLesson(courseId ?? '')
  const updateLesson = useUpdateLesson(courseId ?? '')
  const deleteLesson = useDeleteLesson(courseId ?? '')
  const createQuiz = useCreateQuiz(courseId ?? '')
  const updateQuiz = useUpdateQuiz(courseId ?? '')
  const deleteQuiz = useDeleteQuiz(courseId ?? '')
  const updateCourse = useUpdateCourse()

  const [isEditingCourse, setIsEditingCourse] = useState(false)
  const [isCreatingLesson, setIsCreatingLesson] = useState(false)
  const [editingLesson, setEditingLesson] = useState<TeacherLesson | null>(null)
  const [isCreatingQuiz, setIsCreatingQuiz] = useState(false)
  const [editingQuiz, setEditingQuiz] = useState<TeacherQuiz | null>(null)
  const [deleteLessonTarget, setDeleteLessonTarget] = useState<TeacherLesson | null>(null)
  const [deleteQuizTarget, setDeleteQuizTarget] = useState<TeacherQuiz | null>(null)
  const [pageError, setPageError] = useState('')

  async function runAction(action: () => Promise<void>, fallback: string) {
    setPageError('')
    try {
      await action()
    } catch (error) {
      setPageError(teacherErrorMessage(error, fallback))
    }
  }

  async function handleCreateLesson(payload: LessonCreatePayload) {
    await createLesson.mutateAsync(payload)
    setIsCreatingLesson(false)
  }

  async function handleUpdateLesson(lesson: TeacherLesson, payload: LessonCreatePayload) {
    await updateLesson.mutateAsync({ lessonId: lesson.id, payload })
    setEditingLesson(null)
  }

  async function handleCreateQuiz(payload: QuizCreatePayload) {
    await createQuiz.mutateAsync(payload)
    setIsCreatingQuiz(false)
  }

  async function handleUpdateQuiz(quiz: TeacherQuiz, payload: QuizCreatePayload) {
    await updateQuiz.mutateAsync({ quizId: quiz.id, payload })
    setEditingQuiz(null)
  }

  if (!courseId) {
    return <ErrorState message="Course id is missing." />
  }

  if (course.isPending) {
    return <LoadingCards label="Loading course workspace" />
  }

  if (course.isError || !course.data) {
    return (
      <div className="space-y-6">
        <PageHeading title="Course workspace" />
        <ErrorState
          title="Unable to load this course"
          message={teacherErrorMessage(course.error, 'The course may not exist.')}
          action={
            <ActionLink to="/app/teacher/courses" variant="secondary">
              Back to My Courses
            </ActionLink>
          }
        />
      </div>
    )
  }

  const lessonList = lessons.data ?? []
  const quizList = quizzes.data ?? []

  return (
    <div className="space-y-8">
      <PageHeading
        title={course.data.title}
        description={course.data.description || 'Manage this course content.'}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() =>
                void runAction(async () => {
                  await updateCourse.mutateAsync({
                    courseId,
                    payload: { isPublished: !course.data?.isPublished },
                  })
                }, 'Unable to update the course.')
              }
              disabled={updateCourse.isPending}
            >
              {course.data.isPublished ? 'Unpublish course' : 'Publish course'}
            </Button>
            <Button variant="secondary" onClick={() => setIsEditingCourse(true)}>
              Edit course
            </Button>
          </>
        }
      />

      {pageError ? <ErrorState message={pageError} /> : null}

      {isEditingCourse ? (
        <TeacherCourseForm
          key={course.data.id}
          course={course.data}
          isSaving={updateCourse.isPending}
          onSave={async (payload: CourseCreatePayload) => {
            await updateCourse.mutateAsync({ courseId, payload })
            setIsEditingCourse(false)
          }}
          onCancel={() => setIsEditingCourse(false)}
        />
      ) : null}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="ui-section-title">Lessons</h2>
            <p className="ui-hint">
              Lessons are displayed to students in ascending order.
            </p>
          </div>
          <Button onClick={() => setIsCreatingLesson(true)} disabled={isCreatingLesson}>
            New lesson
          </Button>
        </div>

        {isCreatingLesson ? (
          <TeacherLessonForm
            key="create-lesson"
            defaultOrder={lessonList.length + 1}
            isSaving={createLesson.isPending}
            onSave={handleCreateLesson}
            onCancel={() => setIsCreatingLesson(false)}
          />
        ) : null}

        {lessons.isPending ? <LoadingCards label="Loading lessons" count={2} /> : null}

        {lessons.isError ? (
          <ErrorState
            message={teacherErrorMessage(lessons.error, 'Unable to load lessons.')}
            action={<Button onClick={() => void lessons.refetch()}>Retry</Button>}
          />
        ) : null}

        {!lessons.isPending && !lessons.isError && lessonList.length === 0 ? (
          <EmptyState
            title="No lessons yet"
            message="Add the first lesson to this course."
            action={<Button onClick={() => setIsCreatingLesson(true)}>Add lesson</Button>}
          />
        ) : null}

        <div className="space-y-3">
          {lessonList.map((lesson) => (
            <Card key={lesson.id} className="flex flex-col">
              {editingLesson?.id === lesson.id ? (
                <TeacherLessonForm
                  key={lesson.id}
                  lesson={lesson}
                  defaultOrder={lesson.order}
                  isSaving={updateLesson.isPending}
                  onSave={(payload) => handleUpdateLesson(lesson, payload)}
                  onCancel={() => setEditingLesson(null)}
                />
              ) : (
                <div className="flex flex-1 flex-col gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-strong">
                        Lesson {lesson.order}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-ink">
                        {lesson.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-strong">
                        {lesson.description || 'No description'}
                      </p>
                    </div>
                    <span
                      className={lesson.isPublished ? 'ui-badge-strong' : 'ui-badge'}
                    >
                      {lesson.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                    <ActionLink
                      to={`/app/teacher/courses/${courseId}/lessons/${lesson.id}`}
                      variant="primary"
                    >
                      Open editor
                    </ActionLink>
                    <Button variant="secondary" onClick={() => setEditingLesson(lesson)}>
                      Quick edit
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={updateLesson.isPending}
                      onClick={() =>
                        void runAction(async () => {
                          await updateLesson.mutateAsync({
                            lessonId: lesson.id,
                            payload: { isPublished: !lesson.isPublished },
                          })
                        }, 'Unable to update the lesson.')
                      }
                    >
                      {lesson.isPublished ? 'Unpublish' : 'Publish'}
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => setDeleteLessonTarget(lesson)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="ui-section-title">Quizzes</h2>
            <p className="ui-hint">Build assessments and review submitted attempts.</p>
          </div>
          <Button onClick={() => setIsCreatingQuiz(true)} disabled={isCreatingQuiz}>
            New quiz
          </Button>
        </div>

        {isCreatingQuiz ? (
          <TeacherQuizForm
            key="create-quiz"
            lessons={lessonList}
            isSaving={createQuiz.isPending}
            onSave={handleCreateQuiz}
            onCancel={() => setIsCreatingQuiz(false)}
          />
        ) : null}

        {quizzes.isPending ? <LoadingCards label="Loading quizzes" count={2} /> : null}

        {quizzes.isError ? (
          <ErrorState
            message={teacherErrorMessage(quizzes.error, 'Unable to load quizzes.')}
            action={<Button onClick={() => void quizzes.refetch()}>Retry</Button>}
          />
        ) : null}

        {!quizzes.isPending && !quizzes.isError && quizList.length === 0 ? (
          <EmptyState
            title="No quizzes yet"
            message="Add a quiz to assess student understanding."
            action={<Button onClick={() => setIsCreatingQuiz(true)}>Add quiz</Button>}
          />
        ) : null}

        <div className="space-y-3">
          {quizList.map((quiz) => (
            <Card key={quiz.id} className="flex flex-col">
              {editingQuiz?.id === quiz.id ? (
                <TeacherQuizForm
                  key={quiz.id}
                  quiz={quiz}
                  lessons={lessonList}
                  isSaving={updateQuiz.isPending}
                  onSave={(payload) => handleUpdateQuiz(quiz, payload)}
                  onCancel={() => setEditingQuiz(null)}
                />
              ) : (
                <div className="flex flex-1 flex-col gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-ink">
                        {quiz.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-strong">
                        {quiz.description || 'No description'}
                      </p>
                      <p className="mt-1 text-xs text-muted-strong">
                        {quiz.timeLimitMinutes
                          ? `${quiz.timeLimitMinutes} minute limit`
                          : 'No time limit'}
                        {' · '}
                        {quiz.maxAttempts} maximum attempts
                      </p>
                    </div>
                    <span
                      className={quiz.isPublished ? 'ui-badge-strong' : 'ui-badge'}
                    >
                      {quiz.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                    <ActionLink
                      to={`/app/teacher/courses/${courseId}/quizzes/${quiz.id}`}
                      variant="primary"
                    >
                      Build quiz
                    </ActionLink>
                    <ActionLink
                      to={`/app/teacher/courses/${courseId}/quizzes/${quiz.id}/attempts`}
                      variant="secondary"
                    >
                      Review attempts
                    </ActionLink>
                    <Button variant="secondary" onClick={() => setEditingQuiz(quiz)}>
                      Edit
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={updateQuiz.isPending}
                      onClick={() =>
                        void runAction(async () => {
                          await updateQuiz.mutateAsync({
                            quizId: quiz.id,
                            payload: { isPublished: !quiz.isPublished },
                          })
                        }, 'Unable to update the quiz.')
                      }
                    >
                      {quiz.isPublished ? 'Unpublish' : 'Publish'}
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => setDeleteQuizTarget(quiz)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      </section>

      {deleteLessonTarget ? (
        <ConfirmDialog
          title="Delete lesson"
          message={`Delete "${deleteLessonTarget.title}"? This cannot be undone.`}
          busy={deleteLesson.isPending}
          onConfirm={() =>
            void runAction(async () => {
              await deleteLesson.mutateAsync(deleteLessonTarget.id)
              setDeleteLessonTarget(null)
            }, 'Unable to delete the lesson.')
          }
          onCancel={() => setDeleteLessonTarget(null)}
        />
      ) : null}

      {deleteQuizTarget ? (
        <ConfirmDialog
          title="Delete quiz"
          message={`Delete "${deleteQuizTarget.title}" and its questions? This cannot be undone.`}
          busy={deleteQuiz.isPending}
          onConfirm={() =>
            void runAction(async () => {
              await deleteQuiz.mutateAsync(deleteQuizTarget.id)
              setDeleteQuizTarget(null)
            }, 'Unable to delete the quiz.')
          }
          onCancel={() => setDeleteQuizTarget(null)}
        />
      ) : null}
    </div>
  )
}
