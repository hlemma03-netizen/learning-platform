import { useParams } from 'react-router'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { useCourse } from '@/features/courses/hooks'
import { QuizCard } from '@/features/quiz/components/QuizCard'
import { useCourseQuizzes } from '@/features/quiz/hooks'
import { isApiError } from '@/lib/api/error'

export function CourseQuizzesPage() {
  const { courseId = '' } = useParams()
  const course = useCourse(courseId)
  const quizzes = useCourseQuizzes(courseId)
  const coursePath = `/app/student/courses/${courseId}`
  const quizStatus = isApiError(quizzes.error) ? quizzes.error.status : undefined

  return (
    <div className="space-y-6">
      <PageHeading
        title={course.data ? `Quizzes in ${course.data.title}` : 'Course quizzes'}
        description="Published quizzes for this enrolled course. Review the rules and question count before starting a server-recorded attempt."
        actions={
          <ActionLink to={coursePath} variant="secondary">
            Back to course
          </ActionLink>
        }
      />

      {course.isError ? (
        <p className="ui-hint">Course details are unavailable, but quiz availability is shown below.</p>
      ) : null}

      {quizzes.isPending ? <LoadingCards label="Loading quizzes" /> : null}

      {quizzes.isError ? (
        <ErrorState
          title={
            quizStatus === 403
              ? 'Quiz access denied'
              : quizStatus === 404
                ? 'Course quizzes not found'
                : 'Unable to load quizzes'
          }
          message={
            quizStatus === 404
              ? 'This course or its quizzes could not be found.'
              : isApiError(quizzes.error)
                ? quizzes.error.message
                : 'Please try again.'
          }
          action={<Button onClick={() => void quizzes.refetch()}>Retry</Button>}
        />
      ) : null}

      {!quizzes.isPending && !quizzes.isError ? (
        quizzes.data.length === 0 ? (
          <EmptyState
            title="No quizzes available"
            message="No published quizzes have been added to this course yet. Check back after your instructor publishes one."
            action={
              <ActionLink to={coursePath} variant="secondary">
                Back to course
              </ActionLink>
            }
          />
        ) : (
          <>
            <Card>
              <p className="text-sm leading-relaxed text-muted-strong">
                Choose a quiz to review its question count, question types, time limit, and attempt
                limit. Starting creates a real attempt that is recorded by the server.
              </p>
            </Card>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {quizzes.data.map((quiz) => (
                <QuizCard
                  key={quiz.id}
                  quiz={quiz}
                  footer={
                    <ActionLink
                      to={`/app/student/quizzes/${quiz.id}/attempts`}
                      variant="ghost"
                      className="w-fit"
                    >
                      Attempt history
                    </ActionLink>
                  }
                />
              ))}
            </div>
          </>
        )
      ) : null}
    </div>
  )
}
