import { useState } from 'react'
import { useParams } from 'react-router'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { LessonList } from '@/features/lessons/components/LessonList'
import { useStudentCourseLessons, useStudentLesson } from '@/features/lessons/hooks'
import { useCompleteLesson, useCourseProgress, useLessonProgress } from '@/features/progress/hooks'
import { useCourseQuizzes } from '@/features/quiz/hooks'
import { isApiError } from '@/lib/api/error'

export function LessonViewPage() {
  const { courseId = '', lessonId = '' } = useParams()
  const lessonsQuery = useStudentCourseLessons(courseId)
  const lessonQuery = useStudentLesson(lessonId)
  const canLoadProgress = lessonQuery.isSuccess && lessonsQuery.isSuccess
  const lessonProgressQuery = useLessonProgress(lessonId, canLoadProgress)
  const courseProgressQuery = useCourseProgress(courseId, canLoadProgress)
  const quizzesQuery = useCourseQuizzes(courseId, canLoadProgress)
  const completion = useCompleteLesson(courseId, lessonId)
  const [completionNotice, setCompletionNotice] = useState('')

  if (lessonQuery.isPending || lessonsQuery.isPending) {
    return (
      <div>
        <PageHeading title="Lesson" description="Loading lesson content." />
        <LoadingCards count={2} columns={1} label="Loading lesson" />
      </div>
    )
  }

  const accessError = lessonQuery.isError ? lessonQuery.error : lessonsQuery.error
  if (accessError) {
    const status = isApiError(accessError) ? accessError.status : undefined
    return (
      <div>
        <PageHeading title="Lesson" />
        <ErrorState
          title={status === 403 ? 'Lesson access denied' : 'Lesson not found'}
          message={
            isApiError(accessError)
              ? accessError.message
              : 'This lesson could not be loaded.'
          }
          action={
            <Button
              onClick={() => {
                void lessonQuery.refetch()
                void lessonsQuery.refetch()
              }}
            >
              Retry
            </Button>
          }
        />
      </div>
    )
  }

  const lesson = lessonQuery.data
  const lessons = [...(lessonsQuery.data ?? [])].sort((a, b) => a.order - b.order)
  const currentIndex = lesson ? lessons.findIndex((item) => item.id === lesson.id) : -1

  if (!lesson || currentIndex === -1) {
    return (
      <div>
        <PageHeading title="Lesson" />
        <ErrorState
          title="Lesson not found"
          message="This lesson is not available in this course."
        />
      </div>
    )
  }

  if (lesson.courseId !== courseId) {
    return (
      <div>
        <PageHeading title="Lesson" />
        <ErrorState
          title="Lesson not found"
          message="This lesson does not belong to the requested course."
        />
      </div>
    )
  }

  const previousLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null
  const nextLesson = currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null
  const isCompleted = lessonProgressQuery.data?.isCompleted ?? false
  const lessonQuizzes = quizzesQuery.data?.filter((quiz) => quiz.lessonId === lesson.id) ?? []
  const completionError = completion.isError
    ? isApiError(completion.error)
      ? completion.error.message
      : 'Unable to update progress. Please try again.'
    : ''

  function handleComplete() {
    if (isCompleted || completion.isPending) return
    setCompletionNotice('')
    completion.mutate(undefined, {
      onSuccess: () => setCompletionNotice('Lesson marked complete.'),
    })
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title={lesson.title}
        description={`Lesson ${lesson.order} of ${lessons.length}`}
        actions={
          courseProgressQuery.data ? (
            <span className="ui-badge">
              {courseProgressQuery.data.completedLessons} of{' '}
              {courseProgressQuery.data.totalLessons} lessons completed
            </span>
          ) : null
        }
      />

      {courseProgressQuery.data ? (
        <Card>
          <ProgressBar
            value={courseProgressQuery.data.completionPercentage}
            label="Course progress"
          />
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-4">
          <Card>
            {lesson.description ? (
              <p className="text-sm leading-relaxed text-muted-strong">{lesson.description}</p>
            ) : null}
            {lesson.content ? (
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                {lesson.content}
              </p>
            ) : (
              <p className="mt-4 text-sm text-muted-strong">
                No lesson content provided.
              </p>
            )}
          </Card>

          {completionError ? (
            <div role="alert" className="ui-error-banner">{completionError}</div>
          ) : null}
          {completionNotice ? (
            <div role="status" className="ui-success-banner">{completionNotice}</div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              {previousLesson ? (
                <ActionLink
                  to={`/app/student/courses/${courseId}/lessons/${previousLesson.id}`}
                  variant="secondary"
                  className="w-full justify-start sm:w-fit"
                >
                  Previous lesson
                </ActionLink>
              ) : null}
            </div>
            <Button
              className="w-full sm:w-auto"
              onClick={handleComplete}
              disabled={isCompleted || completion.isPending}
            >
              {isCompleted
                ? 'Lesson completed'
                : completion.isPending
                  ? 'Updating progress...'
                  : 'Mark lesson complete'}
            </Button>
            <div className="flex flex-1 justify-end">
              {nextLesson ? (
                <ActionLink
                  to={`/app/student/courses/${courseId}/lessons/${nextLesson.id}`}
                  variant="secondary"
                  className="w-full justify-end sm:w-fit"
                >
                  Next lesson
                </ActionLink>
              ) : null}
            </div>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <LessonList
            lessons={lessons}
            courseId={courseId}
            activeLessonId={lesson.id}
          />
          <Card>
            <h2 className="ui-section-title">Lesson status</h2>
            <p className="mt-2">
              <span className={isCompleted ? 'ui-badge-success' : 'ui-badge'}>
                {isCompleted ? 'Completed' : 'Not completed'}
              </span>
            </p>
            {lessonProgressQuery.isError ? (
              <p className="ui-error-text mt-2">Progress unavailable.</p>
            ) : null}
          </Card>
          {lessonQuizzes.length > 0 ? (
            <Card>
              <h2 className="ui-section-title">Lesson quizzes</h2>
              <div className="mt-3 space-y-2">
                {lessonQuizzes.map((quiz) => (
                  <ActionLink
                    key={quiz.id}
                    to={`/app/student/quizzes/${quiz.id}`}
                    variant="secondary"
                    className="w-full justify-start"
                  >
                    {quiz.title}
                  </ActionLink>
                ))}
              </div>
            </Card>
          ) : null}
        </aside>
      </div>
    </div>
  )
}

export function LessonViewRoute() {
  const { courseId = '', lessonId = '' } = useParams()
  return <LessonViewPage key={`${courseId}:${lessonId}`} />
}
