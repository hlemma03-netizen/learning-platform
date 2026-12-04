import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { ConfirmDialog } from '@/features/teacher/components/ConfirmDialog'
import { TeacherQuestionEditor } from '@/features/teacher/components/TeacherQuestionEditor'
import { TeacherQuestionForm } from '@/features/teacher/components/TeacherQuestionForm'
import { TeacherQuizForm } from '@/features/teacher/components/TeacherQuizForm'
import {
  useCreateQuestion,
  useDeleteQuiz,
  useTeacherLessons,
  useTeacherQuestions,
  useTeacherQuiz,
  useTeacherQuizAttempts,
  useUpdateQuiz,
} from '@/features/teacher/hooks'
import type {
  QuestionCreatePayload,
  QuizCreatePayload,
} from '@/features/teacher/types'
import { teacherErrorMessage } from '@/features/teacher/teacherUtils'

export function TeacherQuizBuilderPage() {
  const { courseId, quizId } = useParams()
  const navigate = useNavigate()
  const quiz = useTeacherQuiz(quizId)
  const lessons = useTeacherLessons(courseId)
  const questions = useTeacherQuestions(quizId)
  const attempts = useTeacherQuizAttempts(quizId)
  const createQuestion = useCreateQuestion(quizId ?? '')
  const updateQuiz = useUpdateQuiz(courseId ?? '')
  const deleteQuiz = useDeleteQuiz(courseId ?? '')

  const [isEditingQuiz, setIsEditingQuiz] = useState(false)
  const [isAddingQuestion, setIsAddingQuestion] = useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [pageError, setPageError] = useState('')

  if (!courseId || !quizId) {
    return <ErrorState message="Course or quiz id is missing." />
  }

  const courseIdValue = courseId
  const quizIdValue = quizId

  if (quiz.isPending) {
    return <LoadingCards label="Loading quiz builder" count={2} />
  }

  if (quiz.isError || !quiz.data) {
    return (
      <div className="space-y-6">
        <PageHeading title="Quiz builder" />
        <ErrorState
          title="Unable to load this quiz"
          message={teacherErrorMessage(quiz.error, 'The quiz may not exist.')}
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

  const questionList = questions.data ?? []
  const totalPoints = questionList.reduce((sum, question) => sum + question.points, 0)

  async function handleUpdateQuiz(payload: QuizCreatePayload) {
    await updateQuiz.mutateAsync({ quizId: quizIdValue, payload })
    setIsEditingQuiz(false)
  }

  async function handleCreateQuestion(payload: QuestionCreatePayload) {
    await createQuestion.mutateAsync(payload)
    setIsAddingQuestion(false)
  }

  async function handlePublishToggle() {
    if (updateQuiz.isPending) return
    setPageError('')
    try {
      await updateQuiz.mutateAsync({
        quizId: quizIdValue,
        payload: { isPublished: !quiz.data?.isPublished },
      })
    } catch (error) {
      setPageError(teacherErrorMessage(error, 'Unable to update the quiz.'))
    }
  }

  async function handleDelete() {
    if (deleteQuiz.isPending) return
    setPageError('')
    try {
      await deleteQuiz.mutateAsync(quizIdValue)
      navigate(`/app/teacher/courses/${courseIdValue}`, { replace: true })
    } catch (error) {
      setPageError(teacherErrorMessage(error, 'Unable to delete the quiz.'))
    }
  }

  return (
    <div className="space-y-8">
      <PageHeading
        title={`Build quiz: ${quiz.data.title}`}
        description={quiz.data.description || 'Add questions and review student attempts.'}
        actions={
          <Link
            to={`/app/teacher/courses/${courseId}/quizzes/${quizId}/attempts`}
            className="text-sm font-medium text-ink underline"
          >
            Review attempts
          </Link>
        }
      />

      {pageError ? <ErrorState message={pageError} /> : null}

      {isEditingQuiz ? (
        <TeacherQuizForm
          key={quiz.data.id}
          quiz={quiz.data}
          lessons={lessons.data ?? []}
          isSaving={updateQuiz.isPending}
          hasAttempts={Boolean(attempts.data?.length)}
          onSave={handleUpdateQuiz}
          onCancel={() => setIsEditingQuiz(false)}
        />
      ) : (
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink">Quiz settings</h2>
              <p className="mt-2 text-sm text-muted-strong">
                Status: {quiz.data.isPublished ? 'Published' : 'Draft'}
              </p>
              <p className="mt-1 text-sm text-muted-strong">
                {quiz.data.timeLimitMinutes
                  ? `${quiz.data.timeLimitMinutes} minute time limit`
                  : 'No time limit'}
                {' · '}
                {quiz.data.maxAttempts} maximum attempts
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setIsEditingQuiz(true)}>
                Edit settings
              </Button>
              <Button
                variant="secondary"
                onClick={() => void handlePublishToggle()}
                disabled={updateQuiz.isPending}
              >
                {quiz.data.isPublished ? 'Unpublish' : 'Publish'}
              </Button>
              <Button variant="ghost" onClick={() => setIsConfirmingDelete(true)}>
                Delete quiz
              </Button>
            </div>
          </div>
        </Card>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-ink">Questions</h2>
            <p className="mt-1 text-sm text-muted-strong">
              {questionList.length} questions · {totalPoints} total points
            </p>
          </div>
          <Button onClick={() => setIsAddingQuestion(true)} disabled={isAddingQuestion}>
            Add question
          </Button>
        </div>

        {isAddingQuestion ? (
          <TeacherQuestionForm
            key="create-question"
            defaultOrder={questionList.length + 1}
            isSaving={createQuestion.isPending}
            onSave={handleCreateQuestion}
            onCancel={() => setIsAddingQuestion(false)}
          />
        ) : null}

        {questions.isPending ? <LoadingCards label="Loading questions" count={2} /> : null}

        {questions.isError ? (
          <ErrorState
            message={teacherErrorMessage(questions.error, 'Unable to load questions.')}
            action={<Button onClick={() => void questions.refetch()}>Retry</Button>}
          />
        ) : null}

        {!questions.isPending && !questions.isError && questionList.length === 0 ? (
          <EmptyState
            title="No questions yet"
            message="Add a question to start building this assessment."
            action={<Button onClick={() => setIsAddingQuestion(true)}>Add question</Button>}
          />
        ) : null}

        <div className="space-y-4">
          {questionList.map((question) => (
            <TeacherQuestionEditor key={question.id} quizId={quizId} question={question} />
          ))}
        </div>
      </section>

      {isConfirmingDelete ? (
        <ConfirmDialog
          title="Delete quiz"
          message={`Delete "${quiz.data.title}" and its questions? This cannot be undone.`}
          busy={deleteQuiz.isPending}
          onConfirm={() => void handleDelete()}
          onCancel={() => setIsConfirmingDelete(false)}
        />
      ) : null}
    </div>
  )
}
