import { useState } from 'react'
import { Link, useParams } from 'react-router'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { getCourseMeta } from '@/features/courses/englishCourseMeta'
import { useCourse } from '@/features/courses/hooks'
import { useEnrollInCourse } from '@/features/enrollment/hooks'
import { LessonList } from '@/features/lessons/components/LessonList'
import { useStudentCourseLessons } from '@/features/lessons/hooks'
import { useCourseProgress } from '@/features/progress/hooks'
import { QuizCard } from '@/features/quiz/components/QuizCard'
import { useCourseQuizzes } from '@/features/quiz/hooks'
import { isApiError } from '@/lib/api/error'

export function CourseDetailsPage() {
  const { courseId = '' } = useParams()
  const courseQuery = useCourse(courseId)
  const course = courseQuery.data
  const enrolled = course?.isEnrolled ?? false

  const lessonsQuery = useStudentCourseLessons(courseId, enrolled)
  const progressQuery = useCourseProgress(courseId, enrolled)
  const quizzesQuery = useCourseQuizzes(courseId, enrolled)
  const enrollment = useEnrollInCourse()
  const [enrollmentError, setEnrollmentError] = useState('')
  const [enrollmentSuccess, setEnrollmentSuccess] = useState('')

  if (courseQuery.isPending) {
    return <LoadingCards count={1} columns={1} label="Loading course" />
  }

  if (courseQuery.isError) {
    const status = isApiError(courseQuery.error) ? courseQuery.error.status : undefined
    return (
      <div>
        <PageHeading title="Course Details" />
        <ErrorState
          title={status === 404 || status === 422 ? 'Course not found' : 'Unable to load course'}
          message={
            isApiError(courseQuery.error)
              ? courseQuery.error.message
              : 'Please try again.'
          }
          action={
            <Button onClick={() => void courseQuery.refetch()}>Retry</Button>
          }
        />
      </div>
    )
  }

  if (!course) return null

  function handleEnroll() {
    if (enrollment.isPending) return
    setEnrollmentError('')
    setEnrollmentSuccess('')
    enrollment.mutate(courseId, {
      onSuccess: () => setEnrollmentSuccess('You are now enrolled in this course.'),
      onError: (caught) => {
        if (isApiError(caught) && caught.status === 409) {
          setEnrollmentSuccess('You are already enrolled in this course.')
          return
        }
        setEnrollmentError(
          isApiError(caught)
            ? caught.message
            : 'Unable to enroll right now. Please try again.',
        )
      },
    })
  }

  const meta = getCourseMeta(course)
  const lessons = [...(lessonsQuery.data ?? [])].sort((a, b) => a.order - b.order)
  const firstLesson = lessons[0]
  const continueHref = firstLesson
    ? `/app/student/courses/${courseId}/lessons/${firstLesson.id}`
    : '#curriculum'

  return (
    <div className="space-y-6">
      <PageHeading
        title={course.title}
        description="Course overview, learning progress, and enrolled-student resources."
      />

      {enrollmentError ? (
        <div role="alert" className="ui-error-banner">{enrollmentError}</div>
      ) : null}
      {enrollmentSuccess ? (
        <div role="status" className="ui-success-banner">{enrollmentSuccess}</div>
      ) : null}

      <Card className="overflow-hidden p-0">
        <div className="bg-navy px-6 py-8 text-on-brand sm:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 max-w-3xl space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-on-brand/70">
                English course
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-surface/15 px-3 py-1 text-xs font-medium ring-1 ring-inset ring-on-brand/30">
                  {meta.category}
                </span>
                <span className="rounded-full bg-surface/15 px-3 py-1 text-xs font-medium ring-1 ring-inset ring-on-brand/30">
                  {meta.level}
                </span>
                {meta.duration ? (
                  <span className="rounded-full bg-surface/15 px-3 py-1 text-xs font-medium ring-1 ring-inset ring-on-brand/30">
                    {meta.duration}
                  </span>
                ) : null}
                <span className="rounded-full bg-surface/15 px-3 py-1 text-xs font-medium ring-1 ring-inset ring-on-brand/30">
                  {course.isPublished ? 'Published' : 'Draft'}
                </span>
                {enrolled ? <span className="ui-badge-strong">Enrolled</span> : null}
              </div>
              <p className="text-sm leading-relaxed text-on-brand/85">{meta.summary}</p>
              <p className="text-xs text-on-brand/60">
                Instructor details are not available for this course.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {enrolled ? (
                <ActionLink to={continueHref} variant="secondary">
                  Continue learning
                </ActionLink>
              ) : (
                <Button onClick={handleEnroll} disabled={enrollment.isPending}>
                  {enrollment.isPending ? 'Enrolling...' : 'Enroll in course'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      {enrolled && progressQuery.data ? (
        <Card>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="ui-section-title">Your progress</h2>
            <p className="text-sm text-muted-strong">
              {progressQuery.data.isCompleted
                ? 'Course completed'
                : `Completed ${progressQuery.data.completedLessons} of ${progressQuery.data.totalLessons} lessons`}
            </p>
          </div>
          <div className="mt-4">
            <ProgressBar
              value={progressQuery.data.completionPercentage}
              label={`${course.title} progress`}
            />
          </div>
        </Card>
      ) : null}

      {enrolled && progressQuery.isError ? (
        <ErrorState
          title="Unable to load progress"
          message={
            isApiError(progressQuery.error)
              ? progressQuery.error.message
              : 'Please try again.'
          }
          action={<Button onClick={() => void progressQuery.refetch()}>Retry</Button>}
        />
      ) : null}

      <section id="curriculum" className="space-y-4">
        <h2 className="ui-section-title">Curriculum</h2>
        {!enrolled ? (
          <Card>
            <p className="text-sm leading-relaxed text-muted-strong">
              This {meta.level} course focuses on {meta.category}
              {meta.duration ? ` over ${meta.duration}` : ''}. Enroll to browse the full lesson sequence.
            </p>
            <div className="mt-4">
              <EmptyState
                title="Enroll to view lessons"
                message="Lesson titles, lesson content, and quizzes are available to enrolled students."
              />
            </div>
          </Card>
        ) : lessonsQuery.isPending ? (
          <LoadingCards count={2} columns={1} label="Loading lessons" />
        ) : lessonsQuery.isError ? (
          <ErrorState
            title="Unable to load lessons"
            message={
              isApiError(lessonsQuery.error)
                ? lessonsQuery.error.message
                : 'Please try again.'
            }
            action={<Button onClick={() => void lessonsQuery.refetch()}>Retry</Button>}
          />
        ) : (
          <LessonList
            lessons={lessonsQuery.data ?? []}
            courseId={courseId}
            title="Course lessons"
          />
        )}
      </section>

      {enrolled ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="ui-section-title">Quizzes</h2>
            <Link
              to={`/app/student/courses/${courseId}/quizzes`}
              className="ui-link text-sm"
            >
              View all quizzes
            </Link>
          </div>
          {quizzesQuery.isPending ? (
            <LoadingCards count={2} columns={1} label="Loading quizzes" />
          ) : quizzesQuery.isError ? (
            <ErrorState
              title="Unable to load quizzes"
              message={
                isApiError(quizzesQuery.error)
                  ? quizzesQuery.error.message
                  : 'Please try again.'
              }
              action={<Button onClick={() => void quizzesQuery.refetch()}>Retry</Button>}
            />
          ) : quizzesQuery.data.length === 0 ? (
            <EmptyState
              title="No quizzes available"
              message="Published quizzes for this course will appear here."
            />
          ) : (
            <div className="ui-card-grid">
              {quizzesQuery.data.slice(0, 3).map((quiz) => (
                <QuizCard key={quiz.id} quiz={quiz} />
              ))}
            </div>
          )}
        </section>
      ) : null}
    </div>
  )
}
